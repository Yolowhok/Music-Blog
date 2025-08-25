var id, name, username
$(document).ready(function() {
    id = $("#id").val()
    let name = $("#name").val()
    let username = $("#username").val()
    getArticleList(id)
    $(".update-btn").on('click', function() {
        // console.log($("#name").val())
        // console.log($("#username").val())
        name = $("#name").val()
        username = $("#username").val()
        console.log(name, username)
        // let id = $("#id").val()
        // let name = $("#name").val()
        // let username = $("#username").val()
        getArticleList(id)
        updateUserProperty(id, name, username)
    })
})

function updateUserProperty(id, name, username) {
    let data = {
        id: id,
        name: name,
        username: username
    }
    console.log(data)

    $.ajax({
        type: "post",
        url: "/user/updateUserProperty",
        data: data,
        dataType: "json"
    }).done(function(data) {
        console.log("reload")
        location.reload()
    })
}
function getArticleList(user_id) {
    let data = {
        user_id: user_id
    }
    $.ajax({
        type: "post",
        url: "/user/getArticleList",
        data: data,
        dataType: "json"
    }).done(function (data) {
        console.log(data)
        let article = data
        for (let i = 0; i < data.length; i++) {
            $(".otstup").append(`
            <div class="items">
                <div class="preview">
                    <img src="https://html5book.ru/wp-content/uploads/2016/12/photo-8.jpg">
                </div>
                <div class="wrapper">
                    <a href="/articles/article/` + article[i].id +`">
                        <div class="post_hidden">
                            <h3>` + article[i].name + `</h3>
                            <p>` + article[i].description + `</p> 
                        </div>
                    </a>
                </div>
            </div>`)
        }
    })
}
