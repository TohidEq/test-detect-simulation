import { colorText } from "./utils/color-text.js";
import { isLogAllow } from "./utils/log-handler.js";

export function faultChecker(
  circuitJson_correct: Circuit,
  circuitJson_fault: Circuit,
  iowName: string = "",
  iowValue: LogicValue="x",
) {
  isLogAllow() &&
    console.log(
      colorText("\n>> Start :: \t", "green"),
      colorText("faultChecker"),
      iowName === ""
        ? ""
        : "on Fault Injected in iowName: [" +
            colorText(iowName) +
            "] " +
            colorText("value: ", "magenta") +
            "(" +
            colorText("st" + iowValue.toString(), "green") +
            ")",
    );

  const faultsResult: FaultCheckerResult = {
    failure: false,
    faults: {},
  };
  Object.keys(circuitJson_correct.iows).forEach((iowName) => {
    if (
      circuitJson_correct.iows[iowName]!.value !==
      circuitJson_fault.iows[iowName]!.value
    ) {
      const newFault =
        `st${circuitJson_fault.iows[iowName]!.value}` as FaultType;

      isLogAllow() &&
        console.log(
          colorText("\t>>-=> ", "cyan"),
          "(",
          colorText("faultChecker"),
          ")\t :: ",
          colorText("Fault detected", "magenta"),
          " IOW name:",
          colorText(iowName, "cyan"),
          "fault type:",
          colorText(newFault, "cyan"),
        );

      if (circuitJson_fault.iows[iowName]!.type === "output") {
        faultsResult.failure = true;
        isLogAllow() &&
          console.log(
            colorText("\t\t>>-=> ", "red"),
            "(",
            colorText("faultChecker"),
            ")\t :: ",
            colorText("FAILURE DETECTED", "magenta"),
            " output name:",
            colorText(iowName, "cyan"),
            "fault type:",
            colorText(newFault, "cyan"),
          );
      }
      if (Object.keys(faultsResult.faults).includes(iowName)) {
        if (!faultsResult.faults[iowName]?.includes(newFault)) {
          faultsResult.faults[iowName]?.push(newFault);
        }
      } else {
        faultsResult.faults[iowName] = [];
        faultsResult.faults[iowName].push(newFault);
      }
    }
  });

  if (!faultsResult.failure) {
    isLogAllow() &&
      console.log(
        colorText("\t>>-=> ", "cyan"),
        "(",
        colorText("faultChecker"),
        ")\t :: ",
        colorText("NO FAILURE", "red"),
        " on IOW name:",
        colorText(iowName, "cyan"),
        "fault type:",
        "(" +
        colorText("st" + iowValue.toString(), "green") +
        ")",
      );
  }
  isLogAllow() &&
    console.log(
      colorText(">> End   :: \t", "green"),
      colorText("faultChecker"),
    );

  return faultsResult;
}
