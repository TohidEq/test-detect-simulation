// Parsing "*.v" strucural files

import console from "console";
import { colorText } from "../utils/color-text.js";
import { getRegexDeleteComment, getRegexTrimEveryLine } from "./regexes.js";
import { isLogAllow } from "../utils/log-handler.js";

/*
 *
 * verilogParser tasks order:
 *
 * CASE SENSITIVE!!
 *
 * 1. trim
 * 2. remove line commands
 * 3. remove inline commands
 * 4. remove any spaces + `\n`
 * 5. split by `endCommand`
 *
 * ARRAY OF COMMANDS:
 *
 * 6. map the array:
 *   6.1. SKIP: started with removed line
 *   6.2. iow check:
 *     6.2.1. find keyword i/o/w
 *     6.2.2. remove keyword
 *     6.2.3. split by `splitter` and array of i/o/w is ready
 *     6.2.4. map array and make object "Iows[]" type (value=x)
 *     6.2.5. Create object (IOWs: RECORD<STRING,`IOW`>)
 *
 *   6.3. gate check:
 *     6.3.1. find keyword
 *     6.3.2. remove keyword
 *     6.3.3. 2nd word as gateName
 *     6.3.4. get whats between `gateStart` and `gateEnd`:
 *       6.3.4.1. split by `splitter` and
 *                 gate output/inputs array
 *                 is ready
 *                 [0]: output. [k>0]: inputs
 *     6.3.5. create object (Gates: RECORD<STRING,`GATE`>)
 *
 *
 *
 */

export function verilogParser(fileContent: string): Circuit {
  isLogAllow() &&
    console.log(
      colorText("\n>> Start :: \t", "green"),
      "Parser :: ",
      colorText("verilogParser"),
    );
  // wire wirenames,wirenames
  // gate gatename (output, input1, input2, input3..);
  const parserConfig = {
    commentSign: "//",

    removeLines: ["module", "endmodule"],

    splitter: ",",
    endCommand: ";",

    iow: {
      input: "input",
      output: "output",
      wire: "wire",
    },

    gates: {
      gateStart: "(",
      gateEnd: ")",

      buffer: "buff",
      not: "not",
      and: "and",
      nand: "nand",

      or: "or",
      nor: "nor",

      xor: "xor",
      xnor: "xnor",
    },
  };

  const contentCircuitJson: Circuit = {
    iows: {},
    gates: {},
  };

  const checkRemoveLinesRegex = new RegExp(
    `^(${parserConfig.removeLines.join("|")})`,
  );

  const checkIOWRegexes: Record<IowType, RegExp> = {
    output: new RegExp(`^(${parserConfig.iow.output})`),
    input: new RegExp(`^(${parserConfig.iow.input})`),
    wire: new RegExp(`^(${parserConfig.iow.wire})`),
  };

  const checkGateRegexes: Record<GateType, RegExp> = {
    buffer: new RegExp(`^(${parserConfig.gates.buffer})`),
    not: new RegExp(`^(${parserConfig.gates.not})`),
    and: new RegExp(`^(${parserConfig.gates.and})`),
    nand: new RegExp(`^(${parserConfig.gates.nand})`),
    or: new RegExp(`^(${parserConfig.gates.or})`),
    nor: new RegExp(`^(${parserConfig.gates.nor})`),
    xor: new RegExp(`^(${parserConfig.gates.xor})`),
    xnor: new RegExp(`^(${parserConfig.gates.xnor})`),
  };

  isLogAllow() &&
    console.log(
      colorText("\t>>-=> ", "cyan"),
      "(Parser :: ",
      colorText("verilogParser"),
      ")\t :: ",
      colorText("Trim", "magenta"),
    );
  // 1. trim
  const trimmed = fileContent.replace(getRegexTrimEveryLine(), "");

  // 2. remove command lines
  isLogAllow() &&
    console.log(
      colorText("\t>>-=> ", "cyan"),
      "(Parser :: ",
      colorText("verilogParser"),
      ")\t :: ",
      colorText("Remove Command Line", "magenta"),
    );
  const commandsRemovedLine = trimmed.replace(
    getRegexDeleteComment(parserConfig.commentSign, "line"),
    "",
  );

  isLogAllow() &&
    console.log(
      colorText("\t>>-=> ", "cyan"),
      "(Parser :: ",
      colorText("verilogParser"),
      ")\t :: ",
      colorText("Remove Command inLine", "magenta"),
    );
  // 3. remove command inlines
  const commandsRemovedInLine = commandsRemovedLine.replace(
    getRegexDeleteComment(parserConfig.commentSign, "inline"),
    "",
  );

  isLogAllow() &&
    console.log(
      colorText("\t>>-=> ", "cyan"),
      "(Parser :: ",
      colorText("verilogParser"),
      ")\t :: ",
      colorText("Remove Spaces and new lines(\\n)", "magenta"),
    );
  // 4. remove any spaces + `\n`
  const noSpacesAndNewLines = commandsRemovedInLine.replace(/\s+/gm, "");

  isLogAllow() &&
    console.log(
      colorText("\t>>-=> ", "cyan"),
      "(Parser :: ",
      colorText("verilogParser"),
      ")\t :: ",
      colorText(`Split Text by ->${parserConfig.endCommand}<- `, "magenta"),
    );
  // 5. split by `endCommand`
  const contentSplittedArray = noSpacesAndNewLines.split(
    parserConfig.endCommand,
  );

  isLogAllow() &&
    console.log(
      colorText("\t>>-=> ", "cyan"),
      "(Parser :: ",
      colorText("verilogParser"),
      ")\t :: Map all commands for :: ",
      colorText(`IOWs (inputs,outputs,wires) and GATEs`, "magenta"),
    );
  // 6. MAP THE ARRAY
  contentSplittedArray.forEach((item) => {
    let itemType: "gate" | "iow" | null = null;
    let iowType: IowType = "output";
    let gateType: GateType = "and";
    // 6.1 SKIP if started with removedLines
    if (checkRemoveLinesRegex.test(item)) return;

    // 6.2 IOW
    // 6.2.1 find keyword
    Object.entries(checkIOWRegexes).forEach(([type, regex]) => {
      if (regex.test(item)) {
        isLogAllow() &&
          console.log(
            colorText("\t\t>>-=> ", "red"),
            "(Parser :: ",
            colorText("verilogParser"),
            ")\t :: FOUND :: ",
            colorText(`IOWs`, "magenta"),
          );
        itemType = "iow";
        iowType = type as IowType;
      }
    });

    // if we found iow item, make object and put it in `contentCircuitJson`
    if (itemType === "iow") {
      // 6.2.2 remove keyword
      const removedIOWKeyword = item.replace(checkIOWRegexes[iowType], "");
      // 6.2.3
      const splittedIOWItems = removedIOWKeyword.split(parserConfig.splitter);

      // 6.2.4 + 6.2.5
      splittedIOWItems.forEach((itemIOW) => {
        isLogAllow() &&
          console.log(
            colorText("\t\t\t>>-=> ", "green"),
            "(Parser :: ",
            colorText("verilogParser"),
            ")\t :: IOW ::",
            colorText(`INSERT ${itemIOW}`, "magenta"),
          );
        contentCircuitJson.iows[itemIOW] = {
          type: iowType,
          value: "x",
        };
      });
      return; // SKIP
    }

    // 6.3 GATE CHECK

    Object.entries(checkGateRegexes).forEach(([type, regex]) => {
      if (regex.test(item)) {
        isLogAllow() &&
          console.log(
            colorText("\t\t>>-=> ", "red"),
            "(Parser :: ",
            colorText("verilogParser"),
            ")\t :: FOUND :: ",
            colorText(`GATE`, "magenta"),
          );
        itemType = "gate";
        gateType = type as GateType;
      }
    });

    if (itemType === "gate") {
      // 6.3.2 remove keyword
      const removedGateKeyword = item.replace(checkGateRegexes[gateType], "");

      // 6.3.3 get 2nd word as gate name
      // we can remove `gateEnd`
      // then we split by `gateStart`
      // 0 child: gate name
      // 1 child: gate items >> [1][0]: output,  [1][x>0]inputs
      const removeGateEnd = removedGateKeyword.replace(
        parserConfig.gates.gateEnd,
        "",
      );

      const gateArray = removeGateEnd.split(parserConfig.gates.gateStart);

      const gateName = gateArray[0] ?? "ERROR-0-gate-name-not-found";
      const gateOutInsArray = gateArray[1]?.split(parserConfig.splitter) ?? [
        "ERROR-1-output-not-found",
        "ERROR-2-input-not-found",
      ];
      const gateOutput =
        gateOutInsArray.shift() ?? "ERROR-3-gate-output-not-found-nowayyyy"; // pop first item of array
      const gateInputsArray = gateOutInsArray;

      isLogAllow() &&
        console.log(
          colorText("\t\t\t>>-=> ", "green"),
          "(Parser :: ",
          colorText("verilogParser"),
          ")\t :: GATE ::",
          colorText(`INSERT ${gateName}`, "magenta"),
        );
      contentCircuitJson.gates[gateName] = {
        type: gateType,
        out: gateOutput,
        inputs: gateInputsArray,
      };
    }
  });

  isLogAllow() &&
    console.log(
      colorText(">> End   :: \t", "green"),
      "Parser :: ",
      colorText("verilogParser"),
      "\n",
    );
  return contentCircuitJson;
}
