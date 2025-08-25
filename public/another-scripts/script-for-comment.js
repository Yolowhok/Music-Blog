window.onload = function() {
    let comment_user_id = $("#comment_user_id").text()
    let current_user_id = $("#current_user_id").text()
    if (!comment_user_id == current_user_id) {
        $(".delete-article-btn").remove()
    }   
}