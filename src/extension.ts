import * as vscode from "vscode";
import { GoogleGenerativeAI } from "@google/generative-ai";

// Called when extension activates
export function activate(context: vscode.ExtensionContext) {
  console.log("✅ AI Testcase Generator (Gemini) activated!");

  // Command: Set API Key
  let setKey = vscode.commands.registerCommand("aiTestcaseGenerator.setApiKey", async () => {
    const key = await vscode.window.showInputBox({
      prompt: "Enter your Google AI Studio API Key",
      ignoreFocusOut: true,
      password: true,
    });

    if (key) {
      await context.secrets.store("gemini-api-key", key);
      vscode.window.showInformationMessage("✅ Gemini API Key saved securely!");
    }
  });
  context.subscriptions.push(setKey);

  // Command: Generate Test Cases
  let generate = vscode.commands.registerCommand("aiTestcaseGenerator.generate", async () => {
    const apiKey = await context.secrets.get("gemini-api-key");

    if (!apiKey) {
      vscode.window.showErrorMessage("❌ No Gemini API key found. Run 'AI: Set API Key' first.");
      return;
    }

    const userInput = await vscode.window.showInputBox({
      prompt: "Enter user story or acceptance criteria",
    });

    if (!userInput) {
      vscode.window.showErrorMessage("No input provided!");
      return;
    }

    vscode.window.showInformationMessage("⚙️ Generating test cases with Gemini...");

    try {
      const genAI = new GoogleGenerativeAI(apiKey);
      const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });

      const result = await model.generateContent([
        `Generate Gherkin test cases and automation snippets for:\n${userInput}`,
      ]);

      const output = result.response.text();

      const doc = await vscode.workspace.openTextDocument({
        content: output,
        language: "markdown",
      });
      vscode.window.showTextDocument(doc);
    } catch (error: any) {
      vscode.window.showErrorMessage(`Error: ${error.message || error}`);
    }
  });
  context.subscriptions.push(generate);
}
