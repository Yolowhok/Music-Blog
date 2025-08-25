$(document).ready(function() {
    adminAcces(getCurrentUserID())
    console.log(getCurrentUserID())
 }
)
function adminAcces(user_id) {
    let data = {
        user_id: user_id
    }
    $.ajax({
        type: "post",
        url: "/user/getAccess",
        data: data,
        dataType: "json"
    }).done(function (data) {
        console.log(!data, "DATA")
        if (!data) {
            $("#addArticleADMIN").remove()
        }
    })
}

function getCurrentUserID() {
    let id = $("#generalUserID").text()
    return id
}