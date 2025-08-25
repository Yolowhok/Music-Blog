
var express = require("express");
// Вызываем функцию Router(), чтобы создать новый объект маршрутизации. Основной уже располагается в app.js
var router = express.Router();

// Указание, что модуль является экспортируемым (теперь его можно подключать в другие модули)
module.exports = router;

// создание уникальных идентификаторов для фото
var uuid = require('uuid');
var fs = require('fs');
// Обработка медиа
var multipart = require('connect-multiparty');
var multipartMiddleware = multipart();

var db = require("./database.js");

var isAuth = require('./isAuth');


//Сохранение медиа на сервер
router.post('/uploader', multipartMiddleware, function(req, res) {
    var expansion = req.files.upload.type; // тип файла указывается так: image/png
    expansion = expansion.split('/')[1]; // из "image/png" нам нужно извлечь только png, чтобы добавить к имени файла его расширение
    fs.readFile(req.files.upload.path, function (err, data) {
        var newName = uuid.v4() + "." + expansion; // вызываем функцию v4() для того, чтобы уникальный идентификатор был сгенерирован случайным образом
        var newPath = __dirname + '/../public/uploads/' + newName;
        fs.writeFile(newPath, data, function (err) {
            if (err) {
                throw err;
            }
            else {
                html = "<script type='text/javascript'>" +
                        "var funcNum = " + req.query.CKEditorFuncNum + ";" +
                        "var url     = \"/uploads/" + newName + "\";" +
                        "var message = \"Файл успешно загружен\";" +
                        "window.parent.CKEDITOR.tools.callFunction(funcNum, url, message);" +
                        "</script>";
                res.send(html);
            }
        });
    });
});

router.route('/article/:id')
    .get(articleGET)
    function articleGET(req, res) {
        var article = db.get(`SELECT * FROM article WHERE id = ?`, [req.params.id], (err, row) => {
            if (err) {
                throw err
            }
            article = row;
            console.log(article)
            var author = db.get(`SELECT  user.* FROM article
                INNER JOIN user on article.user_id = user.id
                    WHERE article.id = ?`, [article.id], (err, row) => {
                        if (err) {
                            throw err
                        }
                        author = row;
                        if (author==undefined) {
                            author = {
                                name: "Аккаунт удалён"
                            }
                        }
                        var comment = db.all(`SELECT comment.*, user.name as user_name FROM comment
                        inner join user on comment.user_id = user.id
                        WHERE comment.article_id = ?`, [req.params.id], (err, row) => {
                            if (err) {
                                throw err
                            }
                            comment = row;
                            var UserLikes = db.all(`SELECT user.username, user.id FROM article	
                            inner join liked_post on article.id = liked_post.article_id
                                inner join user on user.id =  liked_post.user_id
                                    where article.id = ?`, [article.id], (err, row) => {
                                        if (err) {
                                            throw err
                                        }
                                        UserLikes = row
                                        console.log("USER LIKES", UserLikes)
                                        res.render("article", {
                                            title: "ds",
                                            article: article,
                                            comment: comment,
                                            author: author,
                                            UserLikes: UserLikes
                                        })
                                    })
                        })
                        
                    })
         
        })
    }
router.route('/updateArticle/:id')
    .post(isAuth.isAuthenticated, updateArticlePOST)
    function updateArticlePOST(req, res) {
        let currentDate = new Date(); 
        db.run(`UPDATE article SET name = ?, value = ?, updated_at = ?, description = ? WHERE id = ?`, [req.body.name, req.body.value, currentDate.toLocaleString(), req.body.description, req.params.id], (err) => {
            if (err) {
                throw err;
            }
            res.redirect("/articles/article/" + req.params.id)
        })
    }
router.route('/addArticle')
    .get(isAuth.isAuthenticated, addArticleGET)
    .post(isAuth.isAuthenticated, addArticlePOST)
    function addArticleGET(req, res) {
        res.render("addArticle", {
            title: "Добавить статью"
        })
    }
    function addArticlePOST(req, res) {
        let currentDate = new Date(); 
        db.run(`INSERT INTO article (user_id, name, value, created_at, description) VALUES (?, ?, ?, ?, ?)`, res.locals.id, req.body.name, req.body.value, currentDate.toLocaleString(), req.body.description, (err) =>{
            if (err) {
                throw err;
            }
            res.redirect("addArticle")
        })
    }
router.route('/deleteArticle/:id')
    .post(isAuth.isAuthenticated, deleteArticlePOST) 
    function deleteArticlePOST(req, res) {
        db.run(`DELETE FROM article WHERE id = ?`, [req.params.id], (err) => {
            if (err) {
                throw err
            }
            res.redirect("/articles/ArticleList")
        })
    }    

router.route(`/ArticleList`)
    .get(articleListGET)
    function articleListGET(req, res) {
        db.all(`SELECT * FROM article`, (err, row) => {
            if (err) {
                throw err
            }
            var article = row
            res.render("GeneralPageArticleList",{
                title: "Главная",
                article: article
            })
        })
    }

