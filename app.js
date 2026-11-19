var express = require('express');
var app = express();
app.use(express.static('public'));
app.set("view engine", "pug");

// Home Page
app.route('/').get(function(req, res)
{
   res.render('index', {
       title: 'Home'
   }); 
});

// Register Page (Data Entry)
app.route('/Register').get(function(req, res)
{
   res.render('index', {
       title: 'Register'
   }); 
});

// See Mmebers Page (Data Retrieval)
app.route('/See_Members').get(function(req, res)
{
   res.render('index', {
       title: 'See Members'
   }); 
});

// Contact Us Page
app.route('/Contact_Us').get(function(req, res)
{
   res.render('index', {
       title: 'Contact Us'
   }); 
});

app.listen(8080, function() {
    console.log("Server running on port 8080");
});