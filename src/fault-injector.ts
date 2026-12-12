import { colorText } from "./utils/color-text.js";
import { isLogAllow } from "./utils/log-handler.js";

export function faultInjector(
  circuitJson: Circuit,
  iowName: string,
  iowNewValue: string = "",
): Circuit {
  isLogAllow() &&
    console.log(
      colorText("\n>> Start :: \t", "green"),
      colorText("faultInjector"),
    );
  const cloneCircuitJson = structuredClone(circuitJson);

  isLogAllow() &&
    console.log(
      colorText("\t>>-=> ", "cyan"),
      "(",
      colorText("faultInjector"),
      ")\t :: ",
      colorText("Change IOW", "magenta"),
      "(" + colorText(iowName) + ")'s",
      colorText("value", "magenta"),

      "from",
      colorText(cloneCircuitJson.iows[iowName]!.value, "cyan"),
      "to",
      colorText(
        ["1", "0"].includes(iowNewValue)
          ? iowNewValue
          : cloneCircuitJson.iows[iowName]?.value === "1"
            ? "0"
            : "1",
        "cyan",
      ),
    );
  if (iowNewValue === "") {
    cloneCircuitJson.iows[iowName]!.value =
      cloneCircuitJson.iows[iowName]?.value === "1" ? "0" : ("1" as LogicValue);
  } else {
    cloneCircuitJson.iows[iowName]!.value = iowNewValue as LogicValue;
  }

  isLogAllow() &&
    console.log(
      colorText("\t>>-=> ", "cyan"),
      "(",
      colorText("faultInjector"),
      ")\t :: ",
      colorText("Change other IOW value", "magenta"),
      "to",
      colorText("x", "cyan"),
    );
  Object.keys(cloneCircuitJson.iows).forEach((iowKey) => {
    if (iowKey !== iowName) {
      cloneCircuitJson.iows[iowKey]!.value = "x" as LogicValue;
    }
  });

  isLogAllow() &&
    console.log(
      colorText(">> END   :: \t", "green"),
      colorText("faultInjector"),
    );
  return cloneCircuitJson;
}
