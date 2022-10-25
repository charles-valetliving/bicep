// Copyright (c) Microsoft Corporation.
// Licensed under the MIT License.

import vscode, { env, Uri, window, workspace } from "vscode";
import { Command } from "./types";
import { LanguageClient } from "vscode-languageclient/node";
import { insertResourceRequestType } from "../language";
import { findOrCreateActiveBicepFile } from "./findOrCreateActiveBicepFile";
import { IActionContext } from "@microsoft/vscode-azext-utils";
import { DecompileCommand } from "./decompile";

export class PasteAsBicepCommand implements Command {
  public readonly id = "bicep.pasteAsBicep";

  public constructor(private readonly client: LanguageClient) {}

  public async execute(
    context: IActionContext,
    documentUri?: Uri
  ): Promise<void> {
    documentUri = await findOrCreateActiveBicepFile(
      context,
      documentUri,
      "Choose which Bicep file to paste into" //asdfg
    );

    const document = await workspace.openTextDocument(documentUri);
    const editor = await window.showTextDocument(document);
    
    var clipboardText = await env.clipboard.readText();
    var canPasteAsBicep = await DecompileCommand.mightBeArmTemplateNoThrow(clipboardText);
    if (canPasteAsBicep) {
      editor.edit(eb => eb.insert(editor.selection.start, "BICEP\n" +  clipboardText + "\nBICEP"))
    }
  }
}
