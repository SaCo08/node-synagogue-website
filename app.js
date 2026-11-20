var express = require('express');
var app = express();
app.use(express.static('public'));
app.set("view engine", "pug");

// Home Page
app.route('/').get(function(req, res)
{
   res.render('index', {
       title: 'Home',
       content: 'Welcome to our shul website! Here you can view our minyan schedules and information about our shul.'
       + 'Login or create your account to access your member information, view pledges and donations, and sign up for upcoming events.'
   }); 
});

// Register Page (Data Entry)
app.route('/Register').get(function(req, res)
{
   res.render('index', {
       title: 'Register',
       content: 'Please fill in the form to Register as a member to our Shul.'
   }); 
});

// See Mmebers Page (Data Retrieval)
app.route('/See_Members').get(function(req, res)
{
   res.render('index', {
       title: 'See Members',
       content: 'Here, you can see other members of our Shul!'
   }); 
});

// Contact Us Page
app.route('/Contact_Us').get(function(req, res)
{
   res.render('index', {
       title: 'Contact Us',
       content: 'Please use this form to send us questions or comments.'
   }); 
});

app.listen(8080, function() {
    console.log("Server running on port 8080");
});