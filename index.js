const {
  Client,
  GatewayIntentBits,
  Partials,
  EmbedBuilder,
  ButtonBuilder,
  ButtonStyle,
  ActionRowBuilder,
  Events,
  REST,
  Routes,
  SlashCommandBuilder,
} = require('discord.js');
const dotenv = require('dotenv');
dotenv.config();

const client = new Client({
  intents: [
    GatewayIntentBits.Guilds,
    GatewayIntentBits.GuildMembers,
    GatewayIntentBits.DirectMessages,
  ],
  partials: [Partials.Channel],
});

const TOKEN = process.env.TOKEN;
const CLIENT_ID = process.env.CLIENT_ID;
const VERIFY_URL = "https://ro-verify-sabtraders.netlify.app/";

// =============================
// Register Slash Commands
// =============================
const commands = [
  new SlashCommandBuilder()
    .setName('verify')
    .setDescription('Send the verification message in the server'),
  new SlashCommandBuilder()
    .setName('sendverify')
    .setDescription('Send verification DM to all members'),
].map(cmd => cmd.toJSON());

const rest = new REST({ version: '10' }).setToken(TOKEN);

(async () => {
  try {
    console.log('Registering slash commands...');
    await rest.put(Routes.applicationCommands(CLIENT_ID), { body: commands });
    console.log('✅ Slash commands registered successfully.');
  } catch (error) {
    console.error('Error registering commands:', error);
  }
})();

// =============================
// Bot Ready
// =============================
client.once(Events.ClientReady, () => {
  console.log(`✅ ${client.user.tag} is online and ready!`);
});

// =============================
// Slash Command Handler
// =============================
client.on(Events.InteractionCreate, async interaction => {
  if (!interaction.isChatInputCommand()) return;

  // ----- /verify -----
  if (interaction.commandName === 'verify') {
    const embed = new EmbedBuilder()
      .setTitle('Welcome to Steal A Brainrot Rewards | EVENT')
      .setDescription(
        `Click the button below to **Verify with RoVer** and gain access to the rest of the server.\n\nReply after clicking the green button:`
      )
      .setColor('Green');

    const verifyButton = new ButtonBuilder()
      .setCustomId('rover_verify')
      .setLabel('Verify with RoVer')
      .setStyle(ButtonStyle.Success);

    const helpButton = new ButtonBuilder()
      .setCustomId('help_button')
      .setLabel('Need help?')
      .setStyle(ButtonStyle.Secondary);

    const row = new ActionRowBuilder().addComponents(verifyButton, helpButton);

    await interaction.reply({ embeds: [embed], components: [row] });
  }

  // ----- /sendverify -----
  if (interaction.commandName === 'sendverify') {
    await interaction.reply({
      content: '📩 Sending verification messages to all members...',
      ephemeral: true,
    });

    const guild = interaction.guild;
    if (!guild) return;

    const members = await guild.members.fetch();

    for (const [id, member] of members) {
      if (member.user.bot) continue;
      try {
        const dmEmbed = new EmbedBuilder()
          .setTitle('RoVer Verification Required')
          .setDescription(
            `Hello ${member.user.username}, you must have the **@Verified role (green)** to join this community.\n\nClick on the green button below to verify yourself and gain access.`
          )
          .setColor('Green');

        const verifyButton = new ButtonBuilder()
          .setCustomId('rover_verify')
          .setLabel('Verify with RoVer')
          .setStyle(ButtonStyle.Success);

        const helpButton = new ButtonBuilder()
          .setCustomId('help_button')
          .setLabel('Need help?')
          .setStyle(ButtonStyle.Secondary);

        const row = new ActionRowBuilder().addComponents(verifyButton, helpButton);

        await member.send({ embeds: [dmEmbed], components: [row] });
      } catch (err) {
        console.log(`❌ Could not DM ${member.user.tag}`);
      }
    }

    await interaction.followUp({
      content: '✅ Verification DMs have been sent to all members!',
      ephemeral: true,
    });
  }
});

// =============================
// Button Handler (Verify / Help)
// =============================
client.on(Events.InteractionCreate, async interaction => {
  if (!interaction.isButton()) return;

  if (interaction.customId === 'rover_verify') {
    const replyEmbed = new EmbedBuilder()
      .setColor('Green')
      .setDescription(
        `You are not verified with RoVer!\nYou can verify by going to **${VERIFY_URL}**`
      );

    await interaction.reply({ embeds: [replyEmbed], ephemeral: true });
  }

  if (interaction.customId === 'help_button') {
    const helpEmbed = new EmbedBuilder()
      .setColor('Blue')
      .setDescription(
        `If you need assistance, please contact a moderator or visit **${VERIFY_URL}** for verification instructions.`
      );

    await interaction.reply({ embeds: [helpEmbed], ephemeral: true });
  }
});

// =============================
// Auto DM When New Member Joins
// =============================
client.on(Events.GuildMemberAdd, async member => {
  if (member.user.bot) return;

  try {
    const dmEmbed = new EmbedBuilder()
      .setTitle('Welcome!')
      .setDescription(
        `Hello ${member.user.username}, you must have the **@Verified role (green)** to access this community.\n\nClick on the green button below to verify yourself and gain access.`
      )
      .setColor('Green');

    const verifyButton = new ButtonBuilder()
      .setCustomId('rover_verify')
      .setLabel('Verify with RoVer')
      .setStyle(ButtonStyle.Success);

    const helpButton = new ButtonBuilder()
      .setCustomId('help_button')
      .setLabel('Need help?')
      .setStyle(ButtonStyle.Secondary);

    const row = new ActionRowBuilder().addComponents(verifyButton, helpButton);

    await member.send({ embeds: [dmEmbed], components: [row] });
    console.log(`📩 Sent auto DM to ${member.user.tag}`);
  } catch (err) {
    console.log(`⚠️ Could not DM ${member.user.tag}. DMs may be disabled.`);
  }
});

// =============================
// Login
// =============================
client.login(TOKEN);