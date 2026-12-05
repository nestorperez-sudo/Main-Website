/*
 * Hands the one database connection to every model.
 * Controllers use it like this:
 *   const { coursesModel } = require("../models");
 */
const db = require("../db/connection");

const createCoursesModel = require("./coursesModel");
const createTasksModel = require("./tasksModel");
const createEventsModel = require("./eventsModel");
const createStudySessionsModel = require("./studySessionsModel");
const createGradesModel = require("./gradesModel");
const createUsersModel = require("./usersModel");

module.exports = {
    coursesModel: createCoursesModel(db),
    tasksModel: createTasksModel(db),
    eventsModel: createEventsModel(db),
    studySessionsModel: createStudySessionsModel(db),
    gradesModel: createGradesModel(db),
    usersModel: createUsersModel(db)
};
