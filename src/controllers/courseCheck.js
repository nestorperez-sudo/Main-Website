const { coursesModel } = require("../models");

/*
 * Validators only check the shape of courseId (a whole number). Whether that
 * course exists depends on the stored data, so controllers check it here and
 * add the problem to the same error list, keeping "all errors at once".
 * (The FOREIGN KEY in the database would also refuse it, but as a 500, not
 * as a message next to the field.)
 */
function checkCourseExists(result) {
    const { courseId } = result.value;

    // Skip when courseId is missing/null (optional) or already failed its own check.
    if (courseId !== undefined && courseId !== null && !coursesModel.findById(courseId)) {
        result.errors.push({ field: "courseId", message: "No course with this id." });
        result.valid = false;
    }
    return result;
}

module.exports = { checkCourseExists };
