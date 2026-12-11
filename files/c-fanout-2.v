// Verilog

module c17 (a,b,c,x,y,D,E,F,G,H);

input a,b,c,x,y;

output D,E,F,G,H;

wire L1;

nand x1 (L1, b, c);
nand x2 (D, a, b);
nand x3 (E, L1, c);
nand x4 (F, a, a);
nand x5 (F, x, y);
nand x6 (H, x, a);

endmodule
