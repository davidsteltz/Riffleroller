import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  DEFAULT_BROADSIDE_URL,
  TELEGRAM_MESSAGE_MAX_CHARS,
  buildTelegramPublishPlan,
  deduplicateSentences,
  escapeTelegramAttr,
  escapeTelegramHtml,
  formatBroadsideTelegramHtml,
  generateDailyBroadsideForNewYorkDate,
  getNewYorkDateKey,
  measureTelegramVisibleLength,
  redactTelegramToken,
} from './telegramBroadside';
import type { BroadsideVignette } from './vignettePress';

describe('telegramBroadside formatter and publisher helpers', () => {
  it('escapes HTML special characters safely without double-escaping', () => {
    assert.equal(
      escapeTelegramHtml('Roses & Tea <3 > all'),
      'Roses &amp; Tea &lt;3 &gt; all'
    );
    assert.equal(
      escapeTelegramAttr('https://riffleroller.art/?a=1&b="2"'),
      'https://riffleroller.art/?a=1&amp;b=&quot;2&quot;'
    );
  });

  it('resolves the exact America/New_York calendar date across UTC midnight boundaries', () => {
    // 2027-01-02T03:30:00Z is 2027-01-01 22:30 EST in New York
    assert.equal(getNewYorkDateKey(new Date('2027-01-02T03:30:00.000Z')), '2027-01-01');
    // 2027-01-01T12:00:00Z is 2027-01-01 07:00 EST (scheduled cron time)
    assert.equal(getNewYorkDateKey(new Date('2027-01-01T12:00:00.000Z')), '2027-01-01');
    // 2026-07-02T03:30:00Z is 2026-07-01 23:30 EDT in New York
    assert.equal(getNewYorkDateKey(new Date('2026-07-02T03:30:00.000Z')), '2026-07-01');
    // 2026-07-02T04:05:00Z is 2026-07-02 00:05 EDT in New York
    assert.equal(getNewYorkDateKey(new Date('2026-07-02T04:05:00.000Z')), '2026-07-02');
  });

  it('deduplicates repeated sentences between instrument summary and synthesis', () => {
    const merged = deduplicateSentences([
      'The brass dividers hold true. The balance did not close; the clerk blotted the line anyway.',
      'The balance did not close; the clerk blotted the line anyway.',
    ]);
    assert.equal(
      merged,
      'The brass dividers hold true. The balance did not close; the clerk blotted the line anyway.'
    );

    const smartQuoteDedup = deduplicateSentences([
      'Still, the clerk’s ink dried cleanly.',
      "Still, the clerk's ink dried cleanly.",
    ]);
    assert.equal(smartQuoteDedup, 'Still, the clerk’s ink dried cleanly.');
  });

  it('formats a deterministic daily broadside into the exact Telegram HTML layout', () => {
    const { dateKey, vignette } = generateDailyBroadsideForNewYorkDate(
      new Date('2027-01-01T12:00:00.000Z')
    );
    assert.equal(dateKey, '2027-01-01');

    const html = formatBroadsideTelegramHtml(vignette);

    assert.ok(html.startsWith(`<b>${escapeTelegramHtml(vignette.title.toUpperCase())} — ${vignette.serial}</b>\n`));
    assert.ok(html.includes(`<pre>${escapeTelegramHtml(vignette.almanacDates!.line)}</pre>`));
    assert.ok(
      html.includes(
        `<b>${escapeTelegramHtml(`${vignette.subtitle} · ${vignette.tone.label} Register`)}</b>`
      )
    );
    assert.ok(html.includes(`<i>${escapeTelegramHtml(vignette.epigraph)}</i>`));
    assert.ok(html.includes('<b>I. OMEN — '));
    assert.ok(html.includes('<b>II. TURN — '));
    assert.ok(html.includes('<b>III. RECKONING — '));
    assert.ok(html.includes('<b>[DEBT] '));
    assert.ok(
      html.includes('\n\n— Pressed by Riffleroller™ · The Woodblock Gallery</blockquote>')
    );
    assert.ok(
      html.endsWith(`<a href="${DEFAULT_BROADSIDE_URL}">Open Today's Broadside →</a>`)
    );

    // Optional header toggle
    const withoutHeader = formatBroadsideTelegramHtml(vignette, { includeHeader: false });
    assert.ok(withoutHeader.startsWith('<pre>'));
  });

  it('produces valid, balanced, length-safe Telegram HTML across 30 consecutive days', () => {
    const tags = ['b', 'i', 'pre', 'blockquote', 'a'] as const;
    for (let day = 1; day <= 30; day += 1) {
      const key = `2027-01-${String(day).padStart(2, '0')}`;
      const { vignette } = generateDailyBroadsideForNewYorkDate(new Date(), key);
      const html = formatBroadsideTelegramHtml(vignette);

      assert.ok(
        measureTelegramVisibleLength(html) <= TELEGRAM_MESSAGE_MAX_CHARS,
        `Broadside for ${key} exceeded Telegram 4096-char limit`
      );
      // No unescaped raw ampersands
      assert.equal(
        /&(?!(?:amp|lt|gt|quot);)/.test(html),
        false,
        `Found unescaped & in ${key}`
      );
      for (const tag of tags) {
        const openCount = (html.match(new RegExp(`<${tag}(?:\\s|>)`, 'g')) ?? []).length;
        const closeCount = (html.match(new RegExp(`</${tag}>`, 'g')) ?? []).length;
        assert.equal(openCount, closeCount, `Unbalanced <${tag}> tag on ${key}`);
      }
    }
  });

  it('deduplicates repeated tie scene and coda when formatting HTML', () => {
    const { vignette } = generateDailyBroadsideForNewYorkDate(new Date(), '2027-01-01');
    const duplicateScene = vignette.coda;
    const synthetic: BroadsideVignette = {
      ...vignette,
      tieHighlights: [
        {
          ...vignette.tieHighlights[0],
          category: 'instrument',
          categoryLabel: 'Instrument',
          scene: duplicateScene,
        },
      ],
    };

    const html = formatBroadsideTelegramHtml(synthetic);
    assert.ok(html.includes('<b>[INSTRUMENT] '));
    const occurrences = html.split(escapeTelegramHtml(duplicateScene)).length - 1;
    assert.equal(occurrences, 1, 'Expected repeated sentence between instrument summary and coda to appear once');
  });

  it('builds default sendMessage and optional TELEGRAM_BANNER_URL fallback plans cleanly', () => {
    const { vignette } = generateDailyBroadsideForNewYorkDate(new Date(), '2027-01-01');
    const html = formatBroadsideTelegramHtml(vignette);

    const defaultPlan = buildTelegramPublishPlan(html, { chatId: '@riffleroller' });
    assert.equal(defaultPlan.length, 1);
    assert.equal(defaultPlan[0].method, 'sendMessage');
    if (defaultPlan[0].method === 'sendMessage') {
      assert.deepEqual(defaultPlan[0].payload.link_preview_options, {
        url: DEFAULT_BROADSIDE_URL,
        is_disabled: false,
        show_above_text: true,
        prefer_large_media: true,
      });
    }

    const bannerPreviewPlan = buildTelegramPublishPlan(html, {
      chatId: '@riffleroller',
      bannerUrl: 'https://riffleroller.art/og-image.png',
    });
    assert.equal(bannerPreviewPlan.length, 1);
    assert.equal(bannerPreviewPlan[0].method, 'sendMessage');
    if (bannerPreviewPlan[0].method === 'sendMessage') {
      assert.equal(
        bannerPreviewPlan[0].payload.link_preview_options.url,
        'https://riffleroller.art/og-image.png'
      );
      assert.equal(bannerPreviewPlan[0].payload.link_preview_options.show_above_text, true);
      assert.equal(bannerPreviewPlan[0].payload.link_preview_options.prefer_large_media, true);
    }

    const bannerPhotoPlan = buildTelegramPublishPlan(html, {
      chatId: '@riffleroller',
      bannerUrl: 'https://riffleroller.art/og-image.png',
      bannerAsPhoto: true,
    });
    // Full daily broadside exceeds 1024 chars so sendPhoto splits cleanly into photo + quiet message
    assert.equal(bannerPhotoPlan.length, 2);
    assert.equal(bannerPhotoPlan[0].method, 'sendPhoto');
    assert.equal(bannerPhotoPlan[1].method, 'sendMessage');
  });

  it('redacts Telegram bot tokens from error diagnostics', () => {
    const token = '123456:ABC-DEF1234ghIkl-zyx57W2v1u123ew11';
    const raw = `POST https://api.telegram.org/bot${token}/sendMessage failed for ${token}`;
    const cleaned = redactTelegramToken(raw, token);
    assert.equal(cleaned.includes(token), false);
    assert.ok(cleaned.includes('/bot[REDACTED]/sendMessage'));
  });
});
