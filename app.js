require('dotenv').config();

var express = require('express');
var app = express();
app.use(express.static('public'));
app.set("view engine", "pug");

var nodemailer = require('nodemailer');
app.use(express.urlencoded({ extended: false }));

// Connect to DB
var mysql = require('mysql');

var connect = mysql.createConnection({
    host: "localhost",
    user: "root",
    password: "",
    database: "shul_flow"
});

connect.connect(function(err) {
    if (err) throw err;
    console.log("Connected to shul_flow database.");
});

// Home Page
app.route('/').get(function(req, res)
{
   res.render('home', {
       title: 'Home'
   }); 
});

// Register Page (Data Entry)
app.route('/Register').get(function(req, res)
{
   res.render('register', {
       title: 'Register'
   }); 
});

// See Members Page (Data Retrieval)
app.route('/See_Members').get(function(req, res)
{
    connect.query("SELECT u.first_name, u.last_name, n.nusach_name \n\
               FROM user_info u \n\
               LEFT JOIN nusach_type n \n\
               ON  u.nusach_id = n.nusach_id", function(err, results)
    {
        if (err) throw err;
        
        
       res.render('our_members', {
           title: 'See Members',
           members: results
       });
   }); 
});

// Contact Us Page
app.route('/Contact_Us').get(function(req, res)
{
   res.render('contact_us', {
       title: 'Contact Us'
   }); 
});

// Contact Us Form Submission
app.post('/Contact_Us', async function(req, res)
{
    var name = req.body.name;
    var email = req.body.email;
    var message = req.body.message;

    if (!name || !email || !message) {
        return res.render('contact_us', {
            title: 'Contact Us',
            errorMessage: 'Please complete all fields.'
        });
    }

    var transporter = nodemailer.createTransport({
        service: 'gmail',
        auth: {
            user: process.env.SHUL_EMAIL,
            pass: process.env.SHUL_EMAIL_PASSWORD
        }
    });

    var mailOptions = {
        from: process.env.SHUL_EMAIL,
        to: process.env.SHUL_EMAIL,
        replyTo: email,
        subject: 'ShulFlow Contact Us - ' + name,
        text: 'Name: ' + name +
              '\nEmail: ' + email +
              '\nMessage: ' + message
    };

    try {
        await transporter.sendMail(mailOptions);

        res.render('contact_us', {
            title: 'Contact Us',
            successMessage: 'Your message was sent successfully!'
        });
    } catch (err) {
        console.log(err);

        res.render('contact_us', {
            title: 'Contact Us',
            errorMessage: 'Unable to send your message. Please try again.'
        });
    }
});




app.listen(8080, function() {
    console.log("Server running on port 8080");
});