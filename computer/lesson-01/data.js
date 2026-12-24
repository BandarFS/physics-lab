/* 09.1.01 Computer lesson 01 data: the numbers used in this lesson, with their source. */
window.C01_DATA = {
  high: 1,                               // volts for "1" (simplified; real cores run at about 0.7 to 1.2 V)
  message: [0, 1, 0, 0, 0, 0, 1, 0],     // 66 = the letter B in Unicode
  digits: [4, 0, 7, 2, 9, 1, 5, 8],      // what the ten-level wire sends (any digits would do)
  noiseStart: 0.10,                      // standard deviation in volts
  marginTwo: 1 / 2,                      // half the gap between two levels, V
  marginTen: 1 / 18                      // half of 1/9 V
  // The number of a letter comes from the browser itself (codePointAt), so there is no table here.
};
