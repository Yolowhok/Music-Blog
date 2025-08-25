
var express = require("express");
// Вызываем функцию Router(), чтобы создать новый объект маршрутизации. Основной уже располагается в app.js
var router = express.Router();

var db = require("./database.js");

var isAuth = require('./isAuth');

module.exports = router;

router.route("/article/addComment")
    .post(isAuth.isAuthenticated, addCommentPOST)
    function addCommentPOST(req, res) {
        let currentDate = new Date().toLocaleString(); 
        db.get(`INSERT INTO comment (user_id, value, created_at, article_id) VALUES (?, ?, ?, ?) RETURNING *`, [req.body.user_id, req.body.value, currentDate, req.body.article_id], (err, row) => {
            if (err) {
                throw err;
            }
            let data = row
            if (!req.body.comment_object_id == '') {
                db.get(`INSERT INTO reply (comment_object_id, comment_subject_id) VALUES (?, ?) RETURNING *`, [req.body.comment_object_id, data.id], (err, row) => {
                    if (err) {
                        throw err;
                    }
                })
            }
            console.log(data)
            res.send(JSON.stringify(data))
        })
    }
router.route("/article/getReplyLinks")
    .post(getReplyLinksPOST)
    function getReplyLinksPOST(req, res) {
        db.all(`SELECT  reply.comment_subject_id,  (SELECT user.name FROM user WHERE id = (SELECT user_id FROM comment WHERE id = ? LIMIT 1)) as name FROM comment	
        inner join reply on reply.comment_object_id = comment.id
            where comment.id = ?`, [req.body.comment_object_id, req.body.comment_object_id], (err, row) => {
                                if (err) {
                                    throw err
                                }
                                res.send(row)
                            })
    }
router.route("/article/deleteComment")
    .post(deleteCommentPOST)
    function deleteCommentPOST(req, res) {
        db.run(`DELETE FROM comment WHERE id = ?`, [req.body.comment_id], (err) => {
            if (err) {
                throw err
            }
        })
    }
router.route("/article/likeComment")
    .post(isAuth.isAuthenticated, likeCommentPOST)
    function likeCommentPOST(req, res) {
        db.get(`SELECT * FROM liked_comment WHERE user_id = ? AND comment_id = ?`, [req.body.user_id, req.body.comment_id], (err, row) => {
            if (err) {
                throw err
            }
            console.log(req.body)
            if (row==undefined) {
                console.log("undefined")
                db.run(`INSERT INTO liked_comment (user_id, comment_id) VALUES (?, ?)`, [req.body.user_id, req.body.comment_id], (err) => {
                    if (err) {
                        throw err
                    }
                    console.log("done")

                })
            } else {
                db.run(`DELETE FROM liked_comment where user_id = ? AND comment_id = ?`, [req.body.user_id, req.body.comment_id], (err) => {
                    if (err) {
                        throw err
                    }
                    console.log("delete")
                })
            }


        })
   
    }
router.route("/article/getLikesHeartComment")
    .post(isAuth.isAuthenticated, getLikesHeartPOST)
    function getLikesHeartPOST(req, res) {
        db.all(`SELECT comment.id, liked_comment.user_id FROM comment 
		inner join liked_comment on comment.id = liked_comment.comment_id
			where comment.article_id = ? AND liked_comment.user_id = ?`, [req.body.article_id, req.body.user_id], (err, row) => {
                if (err) {
                    throw err
                }
                console.log(row)
                res.send(row)
            })
    }
router.route("/article/getCommentUserLikes")
    .post(getCommentUserLikesPOST)
    function getCommentUserLikesPOST(req, res) {
        db.all(`SELECT user.name, user.id as user_id, comment.id as comment_id FROM user
        inner join liked_comment on user.id = liked_comment.user_id
            inner join comment on comment.id = liked_comment.comment_id
                where liked_comment.comment_id = ?`, [req.body.comment_id], (err, row) => {
                    if (err) {
                        throw err
                    }
                    res.send(row)
                })
    }
router.route("/article/likeArticle")
    .post(likeArticlePOST)
    function likeArticlePOST(req, res) {
        db.get(`SELECT * FROM liked_post WHERE user_id = ? AND article_id = ?`, [req.body.user_id, req.body.article_id], (err, row) => {
            if (err) {
                throw err
            }

            if (row==undefined) {
                console.log("undefined")
                db.run(`INSERT INTO liked_post (user_id, article_id) VALUES (?, ?)`, [req.body.user_id, req.body.article_id], (err) => {
                    if (err) {
                        throw err
                    }

                })
            } else {
                db.run(`DELETE FROM liked_post where user_id = ? AND article_id = ?`, [req.body.user_id, req.body.article_id], (err) => {
                    if (err) {
                        throw err
                    }
                })
            }


        })
    }
router.route("/article/getLikeHeartArticle")
    .post(getLikeHeartArticlePOST)
    function getLikeHeartArticlePOST(req, res) {
        db.all(`SELECT article.id, liked_post.user_id FROM article 
		inner join liked_post on article.id = liked_post.article_id
			where article.id = ? AND liked_post.user_id = ?`, [req.body.article_id, req.body.user_id], (err, row) => {
                if (err) {
                    throw err
                }
                console.log("body", req.body)
                console.log("row", row)
                res.send(row)
            })
    }
router.route("/article/getArticleUserLikes")
    .post(getUserLikesArticlePOST) 
    function getUserLikesArticlePOST(req, res) {
        db.all(`SELECT user.name, user.id as user_id, article.id as article_id FROM user
        inner join liked_post on user.id = liked_post.user_id
            inner join article on article.id = liked_post.article_id
                where liked_post.article_id = ?`, [req.body.article_id], (err, row) => {
                    if (err) {
                        throw err
                    }
                    console.log(row)
                    res.send(row)
                })
    }
router.route("/article/comment_id/:id")
    .get(getCommentGET)
    function getCommentGET(req, res) {
        db.get(`SELECT comment.*, user.name as user_name, user.id as user_id FROM comment 
            inner join user on user.id = comment.user_id
                WHERE comment.id = ?`, [req.params.id], (err, row) => {
            if (err) {
                throw err
            }
            var comment = row
            console.log("COMMENT --- ", comment)
            db.all(`SELECT user.name, user.id as user_id FROM user
                inner join liked_comment on user.id = liked_comment.user_id
                inner join comment on comment.id = liked_comment.comment_id
                    where liked_comment.comment_id = ?`, [req.params.id], (err, row) => {
                if (err) {
                    throw err
                }
                let user = row
                console.log("COMMENT ", row)
                res.render("comment", {
                title: "Комментарий",
                comment: comment,
                user: user
                })
            })
            
        })    
    }
router.route("/article/updateComment/:commentID")
    .post(updateCommentPOST)
    function updateCommentPOST(req, res) {
        let currentDate = new Date().toLocaleString(); 
        db.run(`UPDATE comment SET value = ?, updated_at = ? WHERE id = ?`, [req.body.value, currentDate, req.params.commentID], (err) => {
            if (err) {
                throw err
            }
            res.redirect("/articles/article/comment_id/" + req.params.commentID)
        })
    }