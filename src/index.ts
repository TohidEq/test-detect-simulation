import { fanoutResolver } from "./fanout-resolver.js";
import { faultInjector } from "./fault-injector.js";
import { FileManager } from "./file-manager.js";
import { logicSimulator, xnorGate, xorGate } from "./logic-simulator.js";
import { verilogParser } from "./parsers/verilog.js";
import { generateTestVector } from "./test-vector-generator.js";


// const x = process.env.NAME;
// console.log(x)

// const xx = new FileManager("./files/c-fanout.v");
const xx = new FileManager("./files/c-fanout.v");
const yy = await xx.read()
// console.log(yy)

// const zz = new FileManager("./files/a.txt");
// await zz.write("abcd\nefg")
// await zz.append("appended\ntest")


// console.log(verilogParser(yy))

const zz = fanoutResolver(verilogParser(yy));
zz.iows["a"]!.value = "1";
const cc = logicSimulator(zz, ["1", "1", "1"]);

console.log(faultInjector(cc, "b"));



// generateTestVector({ numberOfInputs: 4, howManyTestVectors: 10, ordering: -1})
