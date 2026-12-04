require('dotenv').config();

var express = require('express');
var app = express();
app.use(express.static('public'));
app.set("view engine", "pug");

var nodemailer = require('nodemailer');
app.use(express.urlencoded({ extended: false }));

// Connect to DB
var mysql = require('mysql');

// for hashing passwords:
var bcrypt = require('bcryptjs');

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

// Register Form Submission
app.post('/Register', async function(req, res)
{
    var first_name = (req.body.first_name || '').trim();
    var last_name = (req.body.last_name || '').trim();
    var email = (req.body.email || '').trim();
    var tel = req.body.tel;
    var password = req.body.password;
    var membership_type_id = req.body.membership_type_id;
    var nusach_id = req.body.nusach_id;
    
    // Validate form information
    if (!first_name || !last_name || !email ||
        !tel || !password ||
        first_name.length > 50 ||
        last_name.length > 50 ||
        email.length > 50 ||
        !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) ||
        !/^[0-9]{10}$/.test(tel) ||
        !['1', '2'].includes(membership_type_id) ||
        !['1', '2', '3'].includes(nusach_id) ||
        req.body.email_communications !== 'Yes')
    {
        return res.render('register', {
            title: 'Register',
            errorMessage: 'Please complete all fields correctly.'
        });
    }

    try {
        // Hash password before saving to database
        var password_hash = await bcrypt.hash(password, 10);

        // Insert new member into database
        var sql = "INSERT INTO user_info " +
                  "(first_name, last_name, email, tel, password_hash, membership_type_id, nusach_id) " +
                  "VALUES (?, ?, ?, ?, ?, ?, ?)";

        connect.query(sql, [
            first_name,
            last_name,
            email,
            tel,
            password_hash,
            membership_type_id,
            nusach_id
        ], function(err, results)
        {
            if (err) {
                if (err.code === 'ER_DUP_ENTRY') {
                    return res.render('register', {
                        title: 'Register',
                        errorMessage: 'This email address is already registered.'
                    });
                }

                console.log(err);

                return res.render('register', {
                    title: 'Register',
                    errorMessage: 'Unable to register. Please try again.'
                });
            }

            res.render('register', {
                title: 'Register',
                successMessage: 'You have registered successfully!'
            });
        });

    } catch (err) {
        console.log(err);

        res.render('register', {
            title: 'Register',
            errorMessage: 'Unable to register. Please try again.'
        });
    }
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