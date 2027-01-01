import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  DEFAULT_BROADSIDE_URL,
  generateDailyBroadsideForNewYorkDate,
} from './telegramBroadside';
import {
  DISCORD_EMBED_DESCRIPTION_MAX_CHARS,
  DISCORD_EMBED_FIELD_NAME_MAX_CHARS,
  DISCORD_EMBED_FIELD_VALUE_MAX_CHARS,
  DISCORD_EMBED_TITLE_MAX_CHARS,
  DISCORD_EMBED_TOTAL_MAX_CHARS,
  DISCORD_PARLOR_BRASS_COLOR,
  buildBroadsideDiscordPayload,
  deliverBroadsideIndependently,
  formatDiscordBlockquote,
  measureDiscordEmbedLength,
  redactBroadsideSecrets,
  truncateDiscordText,
} from './discordBroadside';
import type { BroadsideVignette } from './vignettePress';

describe('discordBroadside embed formatter and independent delivery', () => {
  it('builds a clean brass-colored Discord webhook embed from the deterministic daily broadside', () => {
    const { vignette } = generateDailyBroadsideForNewYorkDate(
      new Date('2027-01-01T12:00:00.000Z')
    );

    const payload = buildBroadsideDiscordPayload(vignette);
    assert.equal(payload.embeds.length, 1);

    const embed = payload.embeds[0];
    assert.equal(embed.title, `${vignette.title.toUpperCase()} — ${vignette.serial}`);
    assert.equal(embed.url, DEFAULT_BROADSIDE_URL);
    assert.equal(embed.color, DISCORD_PARLOR_BRASS_COLOR);
    assert.equal(embed.color, 0xc9a227);
    assert.ok(embed.description?.startsWith(`\`${vignette.almanacDates!.line}\``));
    assert.ok(
      embed.description?.includes(`**${vignette.subtitle} · ${vignette.tone.label} Register**`)
    );
    assert.ok(embed.description?.includes(`*${vignette.epigraph.trim()}*`));

    // Three narrative beat fields + synthesis blockquote field
    assert.ok(embed.fields.length >= 4);
    assert.ok(embed.fields[0].name.startsWith('I. OMEN — '));
    assert.ok(embed.fields[1].name.startsWith('II. TURN — '));
    assert.ok(embed.fields[2].name.startsWith('III. RECKONING — '));

    const synthesisField = embed.fields[embed.fields.length - 1];
    assert.ok(synthesisField.value.includes('> '));
    assert.equal(embed.footer.text, 'Pressed by Riffleroller™ · The Woodblock Gallery');
    assert.equal(embed.image, undefined);
  });

  it('attaches optional banner image when bannerUrl is configured', () => {
    const { vignette } = generateDailyBroadsideForNewYorkDate(new Date(), '2027-01-01');
    const payload = buildBroadsideDiscordPayload(vignette, {
      bannerUrl: 'https://riffleroller.art/og-image.png',
    });
    assert.deepEqual(payload.embeds[0].image, {
      url: 'https://riffleroller.art/og-image.png',
    });
  });

  it('respects all Discord embed length limits across 30 consecutive days and oversized prose', () => {
    for (let day = 1; day <= 30; day += 1) {
      const key = `2027-01-${String(day).padStart(2, '0')}`;
      const { vignette } = generateDailyBroadsideForNewYorkDate(new Date(), key);
      const embed = buildBroadsideDiscordPayload(vignette).embeds[0];

      assert.ok(embed.title.length <= DISCORD_EMBED_TITLE_MAX_CHARS);
      assert.ok((embed.description?.length ?? 0) <= DISCORD_EMBED_DESCRIPTION_MAX_CHARS);
      for (const field of embed.fields) {
        assert.ok(field.name.length <= DISCORD_EMBED_FIELD_NAME_MAX_CHARS);
        assert.ok(field.value.length <= DISCORD_EMBED_FIELD_VALUE_MAX_CHARS);
      }
      assert.ok(measureDiscordEmbedLength(embed) <= DISCORD_EMBED_TOTAL_MAX_CHARS);
    }

    // Synthetic stress test with oversized beat prose and oversized epigraph
    const { vignette } = generateDailyBroadsideForNewYorkDate(new Date(), '2027-01-01');
    const longProse = 'Ledger '.repeat(300).trim();
    const oversized: BroadsideVignette = {
      ...vignette,
      epigraph: 'E'.repeat(5000),
      beats: vignette.beats.map((b) => ({ ...b, prose: longProse })),
      coda: 'Synthesis '.repeat(250).trim(),
    };
    const embed = buildBroadsideDiscordPayload(oversized).embeds[0];
    assert.ok((embed.description?.length ?? 0) <= DISCORD_EMBED_DESCRIPTION_MAX_CHARS);
    for (const field of embed.fields) {
      assert.ok(field.value.length <= DISCORD_EMBED_FIELD_VALUE_MAX_CHARS);
    }
    assert.ok(measureDiscordEmbedLength(embed) <= DISCORD_EMBED_TOTAL_MAX_CHARS);
  });

  it('formats multi-line blockquotes and truncates cleanly at word boundaries', () => {
    assert.equal(formatDiscordBlockquote('Line one\n\nLine two'), '> Line one\n>\n> Line two');
    assert.equal(truncateDiscordText('alpha beta gamma', 12), 'alpha beta…');
  });

  it('deduplicates repeated tie scene and coda in the Discord synthesis blockquote', () => {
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

    const embed = buildBroadsideDiscordPayload(synthetic).embeds[0];
    const synthesisField = embed.fields[embed.fields.length - 1];
    assert.ok(synthesisField.name.startsWith('[INSTRUMENT] '));
    const occurrences = synthesisField.value.split(duplicateScene).length - 1;
    assert.equal(occurrences, 1);
  });

  it('redacts Discord webhook tokens and Telegram bot tokens from error diagnostics', () => {
    const webhook = 'https://discord.com/api/webhooks/1234567890/super-secret-token_abc';
    const raw = `POST ${webhook} failed with /bot999:secret/sendMessage`;
    const cleaned = redactBroadsideSecrets(raw, {
      telegramBotToken: '999:secret',
      discordWebhookUrl: webhook,
    });
    assert.equal(cleaned.includes('super-secret-token_abc'), false);
    assert.equal(cleaned.includes('999:secret'), false);
  });

  it('runs Telegram and Discord independently across all success, skip, and failure modes', async () => {
    // 1. Discord empty -> silently skipped, Telegram succeeds
    let telegramCalls = 0;
    let discordCalls = 0;
    const skipDiscord = await deliverBroadsideIndependently({
      telegramBotToken: 'tok',
      telegramChatId: '@chan',
      discordWebhookUrl: '',
      sendTelegram: async () => {
        telegramCalls += 1;
        return 'sendMessage';
      },
      sendDiscord: async () => {
        discordCalls += 1;
        return 'HTTP 204';
      },
    });
    assert.equal(skipDiscord.ok, true);
    assert.equal(telegramCalls, 1);
    assert.equal(discordCalls, 0);
    assert.equal(skipDiscord.outcomes.find((o) => o.destination === 'discord')?.status, 'skipped');

    // 2. Telegram fails -> Discord STILL runs, overall ok is false
    let discordRanAfterTelegramFailure = false;
    const tgFails = await deliverBroadsideIndependently({
      telegramBotToken: 'tok',
      telegramChatId: '@chan',
      discordWebhookUrl: 'https://discord.com/api/webhooks/111/secret_token',
      sendTelegram: async () => {
        throw new Error('Telegram HTTP 500 for /bottok/sendMessage');
      },
      sendDiscord: async () => {
        discordRanAfterTelegramFailure = true;
        return 'HTTP 204';
      },
    });
    assert.equal(discordRanAfterTelegramFailure, true);
    assert.equal(tgFails.ok, false);
    assert.equal(tgFails.outcomes.find((o) => o.destination === 'discord')?.status, 'sent');
    assert.equal(tgFails.outcomes.find((o) => o.destination === 'telegram')?.status, 'failed');

    // 3. Discord fails -> Telegram STILL succeeds, overall ok is false
    let telegramRanWhenDiscordFails = false;
    const dcFails = await deliverBroadsideIndependently({
      telegramBotToken: 'tok',
      telegramChatId: '@chan',
      discordWebhookUrl: 'https://discord.com/api/webhooks/111/secret_token',
      sendTelegram: async () => {
        telegramRanWhenDiscordFails = true;
        return 'sendMessage';
      },
      sendDiscord: async () => {
        throw new Error('Discord HTTP 401 at https://discord.com/api/webhooks/111/secret_token');
      },
    });
    assert.equal(telegramRanWhenDiscordFails, true);
    assert.equal(dcFails.ok, false);
    const dcOutcome = dcFails.outcomes.find((o) => o.destination === 'discord');
    assert.equal(dcOutcome?.status, 'failed');
    assert.equal(dcOutcome?.error?.includes('secret_token'), false);

    // 4. Only Discord configured -> Telegram skipped, Discord succeeds, overall ok is true
    const discordOnly = await deliverBroadsideIndependently({
      discordWebhookUrl: 'https://discord.com/api/webhooks/111/secret_token',
      sendTelegram: async () => {
        throw new Error('Should not run Telegram');
      },
      sendDiscord: async () => 'HTTP 204',
    });
    assert.equal(discordOnly.ok, true);
    assert.equal(discordOnly.outcomes.find((o) => o.destination === 'telegram')?.status, 'skipped');
    assert.equal(discordOnly.outcomes.find((o) => o.destination === 'discord')?.status, 'sent');

    // 5. Neither destination configured -> fails loudly
    const neither = await deliverBroadsideIndependently({
      sendTelegram: async () => 'sendMessage',
      sendDiscord: async () => 'HTTP 204',
    });
    assert.equal(neither.ok, false);
  });
});
