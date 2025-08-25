var comment_id_for_answer_links = []
$(document).ready(function () {
    deleteTextArea()
    getUserLikesArticle(getCurrentArticle())

    if ($("#article_user_id").text()!=getCurrentUserID()) {
        $(".delete-article-btn").remove()
        $("#button-edit-description").remove()
        $(".update-btn").remove()
    }
    if (signed()) {
        getLikesHeart(getCurrentUserID(), getCurrentArticle())
        getLikeHeartArticle(getCurrentUserID(), getCurrentArticle())
    }
    $(document).on("click", '.link-on-comment', function(event) { 
        let href = $(this).attr("href");
        fadeAnimation(href)
    }); 
    $("#addComments").on('click', function() {
      if (signed() && addCommentAccess()) {
            console.log("signed")
            addComment()
            deleteTextArea()
            return
        } else {
            window.alert("Вы не авторизованы!")
        }
    })
    // $(".answer-btn").on('click', function() {
    // $("#commendContainerGenenral").on("click", ".ActiveAnswerContainer", function() {
    //     if ($("#answerContainer").hasClass("ActiveAnswerContainer")) {

    //         $(".ActiveAnswerContainer").remove()
    //         $("#answerContainer").removeClass("ActiveAnswerContainer")}
    // })
    $("#commendContainerGenenral").on("click", "#closeAnswer", function() {
                    $("#answerContainer").remove()
    })
    $(".answer-btn").on('click', function() {

        if (signed()){
                $("#answerContainer").remove()
                let commentObjectID = getCommentObjectID(this)
                $("#" + commentObjectID).append(
                    `<div class="container mt-4" id="answerContainer">
                        <textarea class="form-control add-comment" id="valueForAnswerComment" name="value" cols="30" rows="10" required="required"> </textarea>
                        <input class="btn general author" id="addAnswer" type="button" value="Добавить комментарий">
                        <input class="btn general author" id="closeAnswer" type="button" value="Отмена">

                    </div>`
                )

                $("#addAnswer").on('click', function() {
                    let commentValue = $("#valueForAnswerComment").val()
                    addComment(commentObjectID, commentValue)
                    $("#answerContainer").remove()
                })
        } else {
            window.alert("Вы не авторизованы")
        }

    })
    $(".answers-link").each(function () {
        comment_id_for_answer_links.push($(this).children()[0].getAttribute('value'))
    })
    $(".like-comment").each(function () {
        getUserLikes(getCurrentCommentID(this))
    })
    $(".delete-btn").on('click', function() {
        let commentID = $(this).val()
        deleteComment(commentID)
        $("#" + commentID).remove()
    })
    $(".like-comment").on('click', function() {
        if (signed()) {
            let comment_id = $(this).closest(".testAMOUNT").attr("id")
            let user_id = $("#userID").val()
            if ($(this).hasClass("liked")) {
                $(this).removeClass("liked")
                let likes = $("#" + comment_id).find(".likes").text()
                if (!isNaN(likes) && likes!=1) {
                    $("#" + comment_id).find(".likes").text(parseInt(likes)-1)
                } else {
                    $("#" + comment_id).find(".likes").text("")

                }
                likeComment(user_id, comment_id)

            } else {
                $(this).addClass("liked")
                let likes = parseInt($("#" + comment_id).find(".likes").text())

                if (!isNaN(likes)) {
                    $("#" + comment_id).find(".likes").text(parseInt(likes)+1)
                } else {
                    $("#" + comment_id).find(".likes").text(parseInt("1"))

                }

                likeComment(user_id, comment_id)
            }
     
        } else {
            window.alert("Вы не авторизованы")
        }
     

    })

    $(".like-comment-article").on('click', function() {
        if (signed()) {
            let user_id = $("#userID").val()
            let article_id = getCurrentArticle()
    
            if ($(this).hasClass("liked")) {
                let likes = $(".likes-article").text()
                
                $(this).removeClass("liked")
            
                if (!isNaN(likes) && likes!=1) {
                    console.log(parseInt(likes))
                    $(".likes-article").text(parseInt(likes)-1)
                } else {
                    $(".likes-article").text("")
                }
            
                likeArticle(user_id, article_id)
            } else {
                $(this).addClass("liked")
                let likes = $(".likes-article").text()
                if (!isNaN(likes), likes) {
                    console.log(parseInt(likes))
                    $(".likes-article").text(parseInt(likes)+1)
                } else if (likes==1) {
                    console.log(parseInt(likes))
                    $(".likes-article").text(parseInt(likes)+1)
                } else {
                    $(".likes-article").text("1")

                }
                likeArticle(user_id, article_id)
            }
        } else {
            window.alert("Вы не авторизованы")
        }
    })
    loadLinks()




})
function fadeAnimation(elem) {
    $(elem).fadeTo("slow", 0.2).fadeTo("slow", 1)
}  
function deleteTextArea() {
    $("#value").val('')

} 
function getCommentObjectID(attr) {
    let id = $(attr).next().attr("value")
    return id;
}
function getCurrentUserID() {
    let id = $("#userID").attr("value")
    return id
}
function getCurrentArticle() {
    return $("#articleID").val()
}
function getCurrentCommentID(attr) {
    let id = $(attr).closest(".testAMOUNT").attr("id")
    return id
}
function signed() {
    if (getCurrentUserID().length == 0) {
        return false
    }
    else {
        return true
    }
}
function addCommentAccess() {
    if ($("#value").val()=="") {
        window.alert("Сообщение пустое!")
        return false
    }
    else {
        return true
    }
}
// function addReplyNumber() {
//     for (var i = 0; i < 2; i++) {
//         addLinks(comment_id_for_answer_links[i])
//     }
// }
function loadLinks() {
        var params = comment_id_for_answer_links

        for (var i = 0; i < params.length; i++) {
            let p = params[i]

            $.ajax({
                type: "POST",
                url: "/articles/article/getReplyLinks",
                data: {
                    comment_object_id: p
                },
                dataType: "json"
            }).done(function (data) {
                if (!data.length == 0) {
                    for (var i in data) {
                        $("#" + p)
                            .find(".answers-link")
                            .append(`<a class="link-on-comment" href="#` + data[i]["comment_subject_id"] +`">` + `>>` + data[i]["comment_subject_id"]  + `&nbsp; </a>`)
                        
                        $("#" + data[i]["comment_subject_id"])
                            .find(".subject-id-link")
                            .append(`<a class="link-on-comment object-link" href="#`+ p + `">` + ">>" + p + `</a>`)
                            .append("<p>" + data[i].name + ", </p>")
                    }
                    return
                }
            })
        }
      
    }
function addComment(comment_object_id = null, commentValue = null) {
    var user_id = $("#userID").val()
    var article_id = $("#articleID").val()
    if (commentValue==null) {
        var value = $("#value").val()
    } else {
        var value = commentValue
    }
    let params = {
        user_id: user_id,
        article_id: article_id,
        value: value,
        comment_object_id: comment_object_id
    }

    $.ajax({
        type: "POST",
        url: "/articles/article/addComment",
        data: params,
        dataType: "json"
    }).done(function (data) {
        location.reload();
    })
}
function deleteComment(commentID) {
    data = {
        comment_id: commentID
    }
    $.ajax({
        type: 'POST',
        url: "/articles/article/deleteComment",
        data: data,
        dataType: "JSON"
    })
}
function likeComment(user_id, comment_id) {


    let data = {
        user_id: user_id,
        comment_id: comment_id
    }

    $.ajax({
        type: "post",
        url: "/articles/article/likeComment",
        data: data,
        dataType: "json"
    }).done(function() {

    })
}
function getLikesHeart(user_id, article_id) {
    let data = {
        user_id: user_id,
        article_id: article_id
    }
    $.ajax({
        type: "post",
        url: "/articles/article/getLikesHeartComment",
        data: data, 
        dataType: "json"
    }).done(function(data) {
        for (let i = 0; i<data.length; i++) {
            $("#" + data[i]["id"]).children().find(".like-comment").addClass("liked")
        }
    })
}
function getUserLikes(attr) {
    data = {
        comment_id: attr
    }
    $.ajax({
        type: "post",
        url: "/articles/article/getCommentUserLikes",
        data: data, 
        dataType: "json"
    }).done(function (data) {

        if (!data.length==0) {
            let id = data[0]["comment_id"]
            $("#" + id).find(".likes").text(data.length)

            
        }   
    })
}
function likeArticle(user_id, article_id) {
    let data = {
        user_id: user_id,
        article_id: article_id
    }

    $.ajax({
        type: "post",
        url: "/articles/article/likeArticle",
        data: data,
        dataType: "json"
    }).done(function () {

    })
}
function getLikeHeartArticle(user_id, article_id) {
    let data = {
        user_id: user_id,
        article_id: article_id
    }
    console.log(data)
    $.ajax({
        type: "post",
        url: "/articles/article/getLikeHeartArticle",
        data: data,
        dataType: "json"
    }).done(function(data) {
        for (let i = 0; i<data.length; i++) {
            $(".like-comment-article").addClass("liked")
        }
    })
}
function getUserLikesArticle(attr) {
    data = {
        article_id: attr
    }
    $.ajax({
        type: "post",
        url: "/articles/article/getArticleUserLikes",
        data: data,
        dataType: "json"
    }).done(function (data) {
        if (!data.length==0) {
            $(".likes-article").text(data.length)
        }
        console.log(data.length)
    })
}