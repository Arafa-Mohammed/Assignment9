/**
 * LeetCode 14 - Longest Common Prefix
 * https://leetcode.com/problems/longest-common-prefix/
 *
 * Write a function to find the longest common prefix string
 * amongst an array of strings.
 * If there is no common prefix, return an empty string "".
 *
 * @param {string[]} strs
 * @return {string}
 */
var longestCommonPrefix = function (strs) {
    if (!strs || strs.length === 0) return '';

  // Start by assuming the whole first string is the common prefix
    let prefix = strs[0];

    for (let i = 1; i < strs.length; i++) {
    // Shrink the prefix until the current string starts with it
    while (strs[i].indexOf(prefix) !== 0) {
        prefix = prefix.substring(0, prefix.length - 1);

        if (prefix === '') return '';
    }
    }

    return prefix;
};

// ---- Quick local tests ----
// console.log(longestCommonPrefix(["flower", "flow", "flight"])); // "fl"
// console.log(longestCommonPrefix(["dog", "racecar", "car"]));     // ""

module.exports = longestCommonPrefix;
