import { fanoutResolver } from "./fanout-resolver.js";
import { faultChecker } from "./fault-checker.js";
import { faultInjector } from "./fault-injector.js";
import { FileManager } from "./file-manager.js";
import { logicSimulator } from "./logic-simulator.js";
import { verilogParser } from "./parsers/verilog.js";
import { generateTestVector } from "./test-vector-generator.js";
import { colorText } from "./utils/color-text.js";
import { isLogAllow } from "./utils/log-handler.js";

const globalList: {
  testVecotrs: Array<Array<LogicValue>>;
  testVectorsTested: Array<Array<LogicValue>>;
  faultsData: FaultCheckerResult;
} = {
  testVecotrs: [],
  testVectorsTested: [],
  faultsData: {
    failure: false,
    faults: {},
  },
};
const eachTestVectorsNewFaults: Record<string, Array<string>> = {};

/*
 * 1. list of all IOWs (type: FaultCheckerResult)
 *   {
 *     testVectors:[all test-vectors],
 *     testVectorsTested:[tested test-vectors],
 *     faultsData:{
 *       failure:bool,
 *       faults:{ gateName:["st1","st0"] }
 *     }
 *   }
 * 2. list of our Test-Vectors (neede number of inputs btw)
 * 3. map Test-Vectors and try every gate faults on it
 *
 * 4. map (the list of iows(list of ault points)) and insert faults and checkFaults
 *     if failure==true => add faults to our list
 */

const config = {
  workingFilesLocation: "./files/",
  structuralFile: "c-fanout.v",
  testVectorType: "PERCENT", // "PERCENT"  or  "NUMBER"
  testVectorOrder: "RANDOM", // "RANDOM" or "ASC" or "DESC"
  testVectorsPercent: "100",
  testVectorsNumber: "4",
  testVectors: "0",
  fanoutResolveEnable: true,
};

function setConfigsFromEnv() {
  if (process.env.WORKING_FILES_LOCATION)
    config.workingFilesLocation = process.env.WORKING_FILES_LOCATION;
  if (process.env.STRUCTURAL_FILE)
    config.structuralFile = process.env.STRUCTURAL_FILE;
  if (process.env.TEST_VECTOR_TYPE)
    config.testVectorType = process.env.TEST_VECTOR_TYPE;
  if (process.env.TEST_VECTOR_ORDER)
    config.testVectorOrder = process.env.TEST_VECTOR_ORDER;
  if (process.env.TEST_VECTORS_PERCENT)
    config.testVectorsPercent = process.env.TEST_VECTORS_PERCENT;
  if (process.env.TEST_VECTORS_NUMBER)
    config.testVectorsNumber = process.env.TEST_VECTORS_NUMBER;
  if (process.env.FANOUT_RESOLVE)
    config.fanoutResolveEnable =
      process.env.FANOUT_RESOLVE == "1" ? true : false;
}

// calculate test-vectors count based on percent/number type
function calculateTestVectors(numberOfInputs: number) {
  if (
    config.testVectorType === "PERCENT" &&
    config.testVectorsPercent !== "0"
  ) {
    const maxTestVectors = 2 ** numberOfInputs;
    config.testVectors =
      config.testVectorsPercent === "0"
        ? config.testVectorsNumber
        : Math.max(
            1,
            Math.floor(
              (maxTestVectors * Number(config.testVectorsPercent)) / 100,
            ),
          ).toString();
  } else {
    // NUMBER
    config.testVectors = config.testVectorsNumber;
  }
}

function printFaultsStatus(
  faults: FaultCheckerResult,
  iowList: [string, Iow][],
  maxIowInOneLine: number = 3,
) {
  console.log(colorText("\n[==>    Fault STATUS\t<===]"));
  console.log(
    colorText(
      `[==>    FAILURE: ${globalList.faultsData.failure}\t<===]`,
      globalList.faultsData.failure ? "green" : "red",
    ),
  );
  let numberOfIowInOneLine = maxIowInOneLine;
  const entriesOfFaults = Object.entries(faults.faults);
  let logString = "";
  iowList.forEach(([iowName, iow]) => {
    if (numberOfIowInOneLine == 0) {
      console.log(logString);
      logString = "";
      numberOfIowInOneLine = maxIowInOneLine;
    }

    const st0status =
      entriesOfFaults.filter(([iowFaultName, faultTypes]) => {
        if (faultTypes.includes("st0") && iowFaultName === iowName) {
          return true;
        } else {
          return false;
        }
      }).length >= 1;
    const st1status =
      entriesOfFaults.filter(([iowFaultName, faultTypes]) => {
        if (faultTypes.includes("st1") && iowFaultName === iowName) {
          return true;
        } else {
          return false;
        }
      }).length >= 1;

    logString +=
      "[" +
      colorText(iowName, "cyan") +
      "] :" +
      colorText(
        ` ${st0status ? "[X]" : "[ ]"} st0 `,
        st0status ? "green" : "red",
      ) +
      "," +
      colorText(
        `${st1status ? "[X]" : "[ ]"} st1 \t`,
        st1status ? "green" : "red",
      );
    numberOfIowInOneLine -= 1;
  });
  if (logString !== "") {
    console.log(logString);
  }
}

function printTestVectorsStatus(inputList: string[], faultsInARow: number = 3) {
  console.log(colorText("\n[==> TEST VECTORS <===]"));
  console.log("[" + colorText(inputList.join(", "), "cyan") + "]\n");
  globalList.testVectorsTested.forEach((testVector) => {
    const faultsOfThisTestVector =
      eachTestVectorsNewFaults[testVector.join(",") as string];

    for (let i = 0; i <= faultsOfThisTestVector!.length;) {
      console.log(
        (i === 0 ? "[" : " ") +
          colorText(
            i === 0
              ? testVector.join(", ")
              : testVector.join("  ").replaceAll("0", " ").replaceAll("1", " "),
            "magenta",
          ),
        i === 0 ? "] :" : "   ",
        i === 0 ? "[" : " ",
        colorText(
          faultsOfThisTestVector!.slice(i, i + faultsInARow).join(", \t"),
          "green",
        ),
        faultsOfThisTestVector!.length === 0
          ? colorText("<< NOTIGNG >> ", "red")
          : "",
        i + faultsInARow >= faultsOfThisTestVector!.length ? "]" : "",
      );
      i += faultsInARow;
      if (i === faultsOfThisTestVector!.length) i += 1;
    }
  });

  console.log();
}

async function main() {
  isLogAllow() &&
    console.log(
      colorText(">> Start :: \t", "green"),
      colorText(" >>=- MAIN -=<< "),
    );
  setConfigsFromEnv();
  const fileUrl = config.workingFilesLocation + config.structuralFile;

  const benchmarkFile = new FileManager(fileUrl);

  const benchmarkFileContent = await benchmarkFile.read();

  const benchmarkFileJson = config.fanoutResolveEnable
    ? fanoutResolver(verilogParser(benchmarkFileContent))
    : verilogParser(benchmarkFileContent);

  // 1. list of all iows
  const iowsArray = Object.entries(benchmarkFileJson.iows);

  // =============================================
  const numberOfInputs = iowsArray.filter(
    ([iowName, iow]) => iow.type === "input",
  ).length;
  calculateTestVectors(numberOfInputs);
  // =============================================

  const listOfInputKeys = iowsArray
    .filter(([, iow]) => iow.type === "input")
    .map(([iowName]) => iowName);

  // 2. list of test-vectors
  const generateTestVectorConfig = {
    numberOfInputs: numberOfInputs,
    howManyTestVectors: Number(config.testVectors),
    ordering:
      config.testVectorOrder === "ASC"
        ? 1
        : config.testVectorOrder === "DESC"
          ? -1
          : 0, // 0: random
  };
  globalList.testVecotrs = generateTestVector(generateTestVectorConfig);

  // 3. map test-vectors
  isLogAllow() &&
    console.log(
      colorText("\t>>-=> ", "cyan"),
      "(",
      colorText("MAIN"),
      ")\t :: ",
      colorText("ForEach test-vectors ", "magenta"),
    );
  globalList.testVecotrs.map((testVector) => {
    //
    //
    ////
    ///////
    /////////////
    eachTestVectorsNewFaults[testVector.join(",") as string] = [];
    /////////////
    ///////
    ////
    //
    //
    //

    isLogAllow() &&
      console.log(
        colorText("\n\t>>-=> ", "cyan"),
        "(",
        colorText("MAIN"),
        ")\t :: ",
        colorText("Start simulate + check", "magenta"),
        "TEST-VECTOR [" + colorText(testVector.join(",\t"), "cyan") + "] ",
      );
    isLogAllow() &&
      console.log(
        colorText("\t>>-=> ", "cyan"),
        "(",
        colorText("MAIN"),
        ")\t :: ",
        colorText("  << << << << << << <<", "magenta"),
        "<< << << << [" +
          colorText(listOfInputKeys.join(",\t"), "magenta") +
          "] ",
      );

    const trueCircuitJson = logicSimulator(
      benchmarkFileJson,
      testVector,
      `True Values, no fault injected ${testVector.join(",")}`,
    );
    let isThisTestVectorHasFailurePlusNewFaults = false;
    // 4. list of iows and insert faults and checkFaults
    isLogAllow() &&
      console.log(
        colorText("\t\t>>-=> ", "red"),
        "(",
        colorText("MAIN"),
        ")\t :: ",
        colorText("ForEach IOWs inside of testVector's ForEach", "magenta"),
      );
    iowsArray.forEach(([iowName, iow]) => {
      const faultInjectedCircuitJson = faultInjector(trueCircuitJson, iowName);

      const faultSimulatedCircuitJson = logicSimulator(
        faultInjectedCircuitJson,
        testVector,
        ` >>FAULT<< Simulator ${testVector.join(",")} . Fault: ${iowName}.st${trueCircuitJson.iows[iowName]?.value === "1" ? "0" : "1"}`,
      );

      const checkFaultsJson = faultChecker(
        trueCircuitJson,
        faultSimulatedCircuitJson,
        iowName,
        trueCircuitJson.iows[iowName]!.value === "0" ? "1" : "0",
      );
      if (checkFaultsJson.failure) {
        globalList.faultsData.failure = true;
        // find new faults (not exists in globalList)
        // add them to globalList
        // only log faults !!(no extra texts)!!
        Object.entries(checkFaultsJson.faults).forEach(
          ([faultIowName, faultTypesArray]) => {
            //
            //
            ////
            ///////
            /////////////
            ////////////////////////////
            // just for logging :start //
            const allFoundedFaults = Object.values(
              eachTestVectorsNewFaults,
            ).flat(); // merge arrays

            const newFaultString = `${faultIowName}-${faultTypesArray[0]}`;

            if (!allFoundedFaults?.includes(newFaultString)) {
              eachTestVectorsNewFaults[testVector.join(",") as string]?.push(
                newFaultString,
              );
            }
            // just for logging :end ////
            ////////////////////////////
            /////////////
            ///////
            ////
            //
            //
            //
            // console.log("check if there any faultIowName at all or not")
            if (globalList.faultsData.faults[faultIowName] != undefined) {
              if (
                !globalList.faultsData.faults[faultIowName]?.includes(
                  faultTypesArray[0]!.toString() as FaultType,
                )
              ) {
                globalList.faultsData.faults[faultIowName]!.push(
                  faultTypesArray[0] as FaultType,
                );
                isLogAllow() &&
                  console.log(
                    colorText("\t\t\t>>-=> ", "blue"),
                    "(",
                    colorText("MAIN"),
                    ")\t :: ",
                    colorText("New Fault Found. Adding to", "magenta"),
                    `[${colorText(faultIowName)}]${colorText("'s EXISTING list", "magenta")}. new fault list for this iow:`,
                    `[${globalList.faultsData.faults[faultIowName].join(", ")}]`,
                  );
                isThisTestVectorHasFailurePlusNewFaults = true;
              }
            } else {
              globalList.faultsData.faults[faultIowName] = [];
              globalList.faultsData.faults[faultIowName].push(
                faultTypesArray[0]! as FaultType,
              );
              isThisTestVectorHasFailurePlusNewFaults = true;
              isLogAllow() &&
                console.log(
                  colorText("\t\t\t>>-=> ", "blue"),
                  "(",
                  colorText("MAIN"),
                  ")\t :: ",
                  colorText("New Fault Found. Creating NEW", "magenta"),
                  `[${colorText(faultIowName)}]${colorText("'s fault list", "magenta")}. new fault list for this iow:`,
                  `[${globalList.faultsData.faults[faultIowName].join(", ")}]`,
                );
            }
          },
        );
      }
    });
    // end ForEach of IOWs
    isLogAllow() &&
      console.log(
        colorText("\t>>-=> ", "cyan"),
        "(",
        colorText("MAIN"),
        ")\t :: ",
        colorText("------====>> No new ", "red") +
          "[" +
          colorText("Faults", "cyan") +
          " + " +
          colorText("Failure", "cyan") +
          "]" +
          colorText(" <<====------", "red"),
      );
    isLogAllow() &&
      console.log(
        colorText("\t>>-=> ", "cyan"),
        "(",
        colorText("MAIN"),
        ")\t :: ",
        colorText("No Failure for", "magenta"),
        "Test-Vector [" + colorText(testVector.join(",\t"), "cyan") + "] ",
      );
    isLogAllow() &&
      console.log(
        colorText("\t>>-=> ", "cyan"),
        "(",
        colorText("MAIN"),
        ")\t :: ",
        colorText(">> >> >> >> >>", "magenta"),
        ">> >> >> >> [" +
          colorText(listOfInputKeys.join(",\t"), "magenta") +
          "] ",
      );
    globalList.testVectorsTested.push(testVector);
  });

  printTestVectorsStatus(listOfInputKeys);
  printFaultsStatus(globalList.faultsData, iowsArray);
  isLogAllow() &&
    console.log(
      colorText(">> END   :: \t", "green"),
      colorText(" >>=- MAIN -=<< "),
    );

  // =========== saving files ==============

  const fanoutresolvedFile = new FileManager(
    fileUrl + ".fanoutresolved-raw-circuit.json",
  );
  let stringJson = JSON.stringify(benchmarkFileJson, null, 2);
  await fanoutresolvedFile.write(stringJson);

  const globalListFile = new FileManager(fileUrl + ".global-list.json");
  stringJson = JSON.stringify(globalList, null, 2);
  await globalListFile.write(stringJson);

  const faultsCheckList = new FileManager(fileUrl + ".faults.json");
  stringJson = JSON.stringify(globalList.faultsData.faults, null, 2);
  await faultsCheckList.write(stringJson);

  // better saving format:
  // [
  //    [
  //      [input list 1],
  //      [fault list 1]
  //    ],
  //    [
  //      [input list 2],
  //      [fault list 2]
  //    ],
  //    ...
  // ]
  const eachTestVectorsNewFaultsFile = new FileManager(
    fileUrl + ".each-testvectors-new-faults.json",
  );
  stringJson = JSON.stringify(Object.entries(eachTestVectorsNewFaults).map(([testVectorName, faultsList]) => {
        let xxxx = "['" + testVectorName.replaceAll(",", "', '") + "']";
        return [testVectorName.split(","),faultsList];
      }), null, 2);
  await eachTestVectorsNewFaultsFile.write(stringJson);
}

main();

// async function testing(){
//   isLogAllow() &&
//     console.log(
//       colorText(">> Start :: \t", "green"),
//       colorText(" >>=- MAIN -=<< "),
//     );
//   setConfigsFromEnv();
//   const fileUrl = config.workingFilesLocation + config.structuralFile;

//   const benchmarkFile = new FileManager(fileUrl);

//   const benchmarkFileContent = await benchmarkFile.read();

//   const benchmarkFileJson = fanoutResolver(verilogParser(benchmarkFileContent));

//   const goodC = logicSimulator(benchmarkFileJson, ["0", "0", "0"],"GGGGOOODDDDDD")

//   const faultCRaw = faultInjector(goodC, "D")

//   const badC = logicSimulator(faultCRaw,["0", "0", "0"],"BBBBADDDDDD")
//   const jsonFaults = faultChecker(goodC,badC,)

//   console.log(faultCRaw)
// }
