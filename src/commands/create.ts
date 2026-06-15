import {
  type CommandInteraction,
  ModalBuilder,
  LabelBuilder,
  TextInputBuilder,
  TextInputStyle,
  ApplicationIntegrationType,
  ModalSubmitInteraction,
  MessageFlags,
  FileUploadBuilder,
} from "discord.js";
import { Discord, ModalComponent, Slash, SlashGroup } from "discordx";
import { prisma } from "../middlewares/database";

@Discord()
@SlashGroup({
  name: "pasta",
  description: "operations with your's pastas",
  integrationTypes: [ApplicationIntegrationType.UserInstall],
})
export class PastaCreateSlash {
  @SlashGroup("pasta")
  @Slash({
    description: "create a new pasta",
    name: "create",
    integrationTypes: [ApplicationIntegrationType.UserInstall],
  })
  async openPastaCreateModal(interaction: CommandInteraction) {
    const modal = new ModalBuilder()
      .setTitle("Create a new pasta")
      .setCustomId("pastaCreateModal");

    const keywordsInputComponent = new LabelBuilder()
      .setLabel("keywords")
      .setTextInputComponent(
        new TextInputBuilder()
          .setCustomId("keywordsField")
          .setStyle(TextInputStyle.Short)
          .setRequired(true),
      );

    const textInputComponent = new LabelBuilder()
      .setLabel("text")
      .setTextInputComponent(
        new TextInputBuilder()
          .setCustomId("textField")
          .setStyle(TextInputStyle.Paragraph),
      );

    const fileInputComponent = new LabelBuilder()
      .setLabel("file")
      .setFileUploadComponent(
        new FileUploadBuilder().setCustomId("fileField").setMaxValues(1),
      );

    modal.addLabelComponents(
      keywordsInputComponent,
      textInputComponent,
      fileInputComponent,
    );
    await interaction.showModal(modal);
  }

  @ModalComponent()
  async pastaCreateModal(interaction: ModalSubmitInteraction) {
    const user = await prisma.user.findUnique({
      where: { discordId: interaction.user.id },
    });

    if (!user || !user.apiKey) {
      await interaction.reply({
        content: "no_api_key_message",
        flags: MessageFlags.Ephemeral,
      });
      return;
    }

    const [keywords, text] = ["keywordsField", "textField"].map((id) =>
      interaction.fields.getTextInputValue(id),
    );
    const file = interaction.fields.getUploadedFiles("fileField")?.first();

    const formData = new FormData();
    formData.append("keywords", keywords);
    formData.append("text", text);

    if (file) {
      const response = await fetch(file.url);
      const blob = await response.blob();
      formData.append("file", blob, file.name);
    }

    await fetch(process.env.SYNCPASTA_API_URL + "pasta", {
      method: "POST",
      headers: {
        Authorization: "ApiKey " + (user.apiKey ?? ""),
      },
      body: formData,
    });

    await interaction.reply({ content: "done", flags: MessageFlags.Ephemeral });
  }
}
