import {
  type CommandInteraction,
  ApplicationIntegrationType,
  ApplicationCommandOptionType,
  MessageFlags,
} from "discord.js";
import { Discord, Slash, SlashOption } from "discordx";
import { prisma } from "../middlewares/database";

@Discord()
export class ApiKeySlash {
  @Slash({
    description: "set api key",
    name: "apikey",
    integrationTypes: [ApplicationIntegrationType.UserInstall],
  })
  async apikey(
    @SlashOption({
      name: "apikey",
      description: "your api key",
      required: true,
      type: ApplicationCommandOptionType.String,
    })
    apiKey: string,
    interaction: CommandInteraction,
  ): Promise<void> {
    await prisma.user.upsert({
      where: { discordId: interaction.user.id },
      update: { apiKey },
      create: {
        discordId: interaction.user.id,
        apiKey,
      },
    });

    await interaction.reply({
      content: "done",
      flags: MessageFlags.Ephemeral,
    });
  }
}
