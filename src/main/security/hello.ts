import { execFile } from "node:child_process";

/**
 * Windows Hello (UserConsentVerifier) דרך PowerShell של Windows, בלי רכיב מקומי שצריך לבנות.
 * החלון של Windows מבקש טביעת אצבע, פנים או PIN של Windows. אם Hello לא מוגדר במחשב, נכנסים בקוד הכניסה של המערכת.
 * הודעת החלון עוברת ב-EncodedCommand, כדי שהעברית לא תיפגם.
 */
export type HelloResult = "ok" | "canceled" | "unavailable";

export function helloScript(message: string): string {
  const msg = message.replace(/'/g, "''");
  return [
    "$ErrorActionPreference = 'Stop'",
    "Add-Type -AssemblyName System.Runtime.WindowsRuntime",
    "$asTask = ([System.WindowsRuntimeSystemExtensions].GetMethods() | Where-Object { $_.Name -eq 'AsTask' -and $_.GetParameters().Count -eq 1 -and $_.GetParameters()[0].ParameterType.Name -eq 'IAsyncOperation`1' })[0]",
    "function Await($op, $type) { $t = $asTask.MakeGenericMethod($type).Invoke($null, @($op)); $t.Wait(-1) | Out-Null; $t.Result }",
    "$v = [Windows.Security.Credentials.UI.UserConsentVerifier, Windows.Security.Credentials.UI, ContentType = WindowsRuntime]",
    "$a = Await ($v::CheckAvailabilityAsync()) ([Windows.Security.Credentials.UI.UserConsentVerifierAvailability])",
    "if ($a -ne 'Available') { Write-Output \"unavailable:$a\"; exit 0 }",
    `$r = Await ($v::RequestVerificationAsync('${msg}')) ([Windows.Security.Credentials.UI.UserConsentVerificationResult])`,
    "Write-Output \"result:$r\"",
  ].join("\n");
}

export function parseHello(out: string): HelloResult {
  if (/result:Verified/.test(out)) return "ok";
  if (/unavailable:/.test(out) || /DeviceNotPresent|NotConfiguredForUser|DisabledByPolicy/.test(out)) return "unavailable";
  return "canceled";
}

export function verifyHello(message: string): Promise<HelloResult> {
  if (process.platform !== "win32") return Promise.resolve("unavailable");
  const encoded = Buffer.from(helloScript(message), "utf16le").toString("base64");
  return new Promise((resolve) => {
    execFile(
      "powershell.exe",
      ["-NoProfile", "-NonInteractive", "-ExecutionPolicy", "Bypass", "-EncodedCommand", encoded],
      { windowsHide: true, timeout: 120_000 },
      (err, stdout) => resolve(err && !stdout ? "unavailable" : parseHello(String(stdout))),
    );
  });
}
