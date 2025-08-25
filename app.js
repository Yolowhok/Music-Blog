// Подключение модуля express
var express = require("express");

// Создание объекта  express
var app = express();

var passport = require('passport');
var expressSession = require('express-session');
var flash = require('connect-flash');
var pp = require('./routes/passport');

// Указание, что каталог public используется для хранения статических файлов
app.use(express.static("public"));


var bodyParser = require('body-parser');
app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: false }));


// Подключение шаблонизатора Pug.
app.set("view engine", "pug");

// Указание пути к каталогу, который хранит шаблоны в формате Pug.
app.set("views", "./views");

app.locals.basedir = '/Users/antonprilovsky/WEB VisualStudio /General Project/';


app.use(flash());
app.use(expressSession({secret: "key"}));
app.use(passport.initialize());
app.use(passport.session());

// Указание номера порта, через который будет запускаться приложение.
app.listen(4000);

app.use(function (req, res, next) {
    res.locals.username = req.user ? req.user.username : "";
    res.locals.id = req.user ? req.user.id : "";
    res.locals.registration_date = req.user ? req.user.registration_date : "";
    res.locals.name = req.user ? req.user.namee : "";
    // console.log("user: ", res.locals.user)
    next();
});

// Определение обработчика для маршрута "/".
// request — HTTP-запрос, свойствами которого являются строки запроса, параметры, тело запроса, заголовки HTTP.
// response — HTTP-ответ, который приложение Express отправляет при получении HTTP-запроса.
app.get("/", function(request, response)  {
   // render() — функция, которая на основе шаблона (в данном случае шаблона index.pug) генерирует страницу html, которая отправляется пользователю.
    response.render("index");
});

// Определение обработчикв для маршрута "/test"
app.get("/test", function(request, response)  {
    response.render("test", {description: "Описание страницы"}); 
});
app.get("/information", function(request, response)  {
    response.render("test", {description: "На этой странице будет описание проекта"});
  });


var article = require('./routes/article');
var comment = require('./routes/comment')
app.use('/articles/', article, comment)

var authentication = require('./routes/authentication');
app.use('/', authentication);

var user = require('./routes/user')
app.use('/user/', user)




