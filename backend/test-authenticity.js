
import calculateAuthenticity from "./authenticity.js";

const comments = [
    "This product review is very useful",
    "I learned many things from this video",
    "Nice video",
    "Nice video",
    "Amazing explanation of the product features"
];

const result = calculateAuthenticity(comments);

console.log(result);
