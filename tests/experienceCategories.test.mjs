import test from "node:test";
import assert from "node:assert/strict";
import { experienceCategory, experienceCategories } from "../src/utils/experienceCategories.mjs";

test("the student filter presents eleven categories and groups legacy catalogue records", () => {
  assert.equal(experienceCategories.length, 11);
  for (const [category, title, expected] of [
    ["Aviation", "Flight day", "Transportation"],
    ["Trades", "Welding Intermediate", "Manufacturing & Automation"],
    ["General", "Open house", "Explore SAIT"],
    ["Health", "Medical Terminology", "Health & Public Safety"],
    ["Science & Discovery", "Campus Lab", "Science & Discovery"],
  ]) {
    assert.equal(experienceCategory({ category, title }), expected);
  }
});
