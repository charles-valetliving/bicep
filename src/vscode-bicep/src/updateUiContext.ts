// Copyright (c) Microsoft Corporation.
// Licensed under the MIT License.

import { commands, env, window } from "vscode";
import { DecompileCommand } from "./commands/decompile";

export async function updateUiContext(): Promise<void> {
  let cannotDecompile = false; // Only disable if the current editor is JSON but not an ARM template.
  const currentDocument = window.activeTextEditor?.document;

  if (currentDocument) {
    switch (currentDocument.languageId) {
      case "arm-template":
      case "json":
      case "jsonc":
        cannotDecompile = !(await DecompileCommand.mightBeArmTemplateNoThrow(
          currentDocument.uri
        ));
        break;
    }
  }

  await commands.executeCommand(
    "setContext",
    "bicep.cannotDecompile",
    cannotDecompile
  );

  var clipboardText = await env.clipboard.readText();
  var canPasteAsBicep = await DecompileCommand.mightBeArmTemplateNoThrow(clipboardText);
  console.log("");
  console.log(clipboardText);
  console.log(`canPasteAsBicep: ${canPasteAsBicep}`);
  await commands.executeCommand(
    "setContext",
    "bicep.canPasteAsBicep",
    canPasteAsBicep
  );
}
