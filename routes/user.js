
var express = require("express");
// Вызываем функцию Router(), чтобы создать новый объект маршрутизации. Основной уже располагается в app.js
var router = express.Router();

// Указание, что модуль является экспортируемым (теперь его можно подключать в другие модули)
module.exports = router;

// // создание уникальных идентификаторов для фото
// var uuid = require('uuid');
// var fs = require('fs');
// // Обработка медиа
// var multipart = require('connect-multiparty');
// var multipartMiddleware = multipart();

var db = require("./database.js");

var isAuth = require('./isAuth');

router.route(`/:id/profile`)
    .get(profileGET) 
    function profileGET(req, res) {
        db.get(`SELECT name, username, registration_date, id FROM user WHERE id = ?`, [req.params.id], (err, row) => {
            if (err) {
                throw err;
            }
            console.log(row)
            res.render(`user`, { 
                title: "Профиль",
                user: row
                })
        })
    }
router.route("/updateUserProperty")
    .post(updateUserPropertyPOST)
    function updateUserPropertyPOST(req, res) {
        console.log(req.body)
        db.get(`UPDATE user SET name = ? WHERE id = ? RETURNING*`, [req.body.name, req.body.id], (err, row) => {
            if (err) {
                throw err
            }
            // res.redirect("/user/" + row.id + "/profile")
            res.send(row)
        })
    }
router.route("/getArticleList")
    .post(getArticlesPOST) 
    function getArticlesPOST(req, res) {
        db.all(`SELECT * FROM article WHERE user_id = ?`, [req.body.user_id], (err, row) => {
            if (err) {
                throw err
            }
            console.log(row)
            res.send(row)
        })
    }
router.route("/getAccess")
    .post(getAccessPOST)
    function getAccessPOST(req, res) {
        db.get(`SELECT user.name FROM user 
            inner join admin on user.id = admin.user_id
                WHERE user.id = ?`, [req.body.user_id], (err, row) => {
                    if (err) {
                        throw err
                    }
                    let bool;
                    if (row!=undefined) {
                        bool = true
                        res.send(bool)
                    } else {
                        bool = false
                        res.send(bool)
                    }
                })

    }