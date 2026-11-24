/*
 * This page connects to the databse. 
 * Then, it displays a form for the user to fill in and saves the submitted information to the database. 
 * Finally, it displays first and last names from that table on the page.
*/

// Import needed modules
var http = require('http');
var fs = require('fs');
var querystring = require('querystring');
var mysql = require('mysql');
var bcrypt = require('bcryptjs');

// Connect to the existing MySQL database
var con = mysql.createConnection({
    host: 'localhost',
    user: 'root',
    password: '',
    database: 'shul_flow'
});

con.connect(function(err) {
    if (err) throw err;
    console.log('Connected to shul_flow!');
});

// Prevent HTML code in names from being displayed as HTML
function escapeHTML(value) {
    return String(value).replace(/[&<>"']/g, function(char) {
        return {
            '&': '&amp;',
            '<': '&lt;',
            '>': '&gt;',
            '"': '&quot;',
            "'": '&#39;'
        }[char];
    });
}

// Display the registration form and community members
function showRegistrationAndMembers(res) {

    fs.readFile('./register.html', 'utf8', function(err, html) {

        if (err) {
            res.writeHead(500, {'Content-Type': 'text/plain'});
            return res.end('Could not find register.html.');
        }

        // Get member names from the database
        var sql = 'SELECT first_name, last_name FROM user_info ORDER BY last_name, first_name';

        con.query(sql, function(err, members) {

            if (err) {
                console.log(err);
                res.writeHead(500, {'Content-Type': 'text/plain'});
                return res.end('Could not load members.');
            }

            var list = '<h2>Community Members</h2><ul>';

            members.forEach(function(member) {
                list += '<li>' + escapeHTML(member.first_name) +
                        ' ' + escapeHTML(member.last_name) + '</li>';
            });

            list += '</ul>';

            res.writeHead(200, {'Content-Type': 'text/html; charset=utf-8'});
            res.end(html.replace('</main>', list + '</main>'));
        });
    });
}

// Save a new registration to the database
function saveRegistration(form, res) {

    // Check required fields and valid reference IDs
    if (!form.first_name || !form.last_name || !form.email ||
        !form.password ||
        !['1', '2'].includes(form.membership_type_id) ||
        !['1', '2', '3'].includes(form.nusach_id) ||
        !/^[0-9]{10}$/.test(form.tel || '')) {

        res.writeHead(400, {'Content-Type': 'text/plain'});
        return res.end('Please complete all fields correctly.');
    }

    // Hash the password before saving
    bcrypt.hash(form.password, 10, function(err, passwordHash) {

        if (err) {
            console.log(err);
            res.writeHead(500, {'Content-Type': 'text/plain'});
            return res.end('Could not process registration.');
        }

        // Insert new member into user_info
        var sql =
            'INSERT INTO user_info ' +
            '(first_name, last_name, email, tel, password_hash, membership_type_id, nusach_id) ' +
            'VALUES (?, ?, ?, ?, ?, ?, ?)';

        var values = [
            form.first_name.trim(),
            form.last_name.trim(),
            form.email.trim(),
            form.tel,
            passwordHash,
            Number(form.membership_type_id),
            Number(form.nusach_id)
        ];

        con.query(sql, values, function(err) {

            if (err) {
                console.log(err);

                if (err.code === 'ER_DUP_ENTRY') {
                    res.writeHead(409, {'Content-Type': 'text/plain'});
                    return res.end('This email is already registered.');
                }

                res.writeHead(500, {'Content-Type': 'text/plain'});
                return res.end('Could not save registration.');
            }

            // Reload page to show the updated member list
            res.writeHead(303, {'Location': '/'});
            res.end();
        });
    });
}

// Create the Node.js server
http.createServer(function(req, res) {

    // Show registration form and member list
    if (req.method === 'GET' && req.url === '/') {
        return showRegistrationAndMembers(res);
    }

    // Process a submitted registration
    if (req.method === 'POST' && req.url === '/submit') {

        var body = '';

        req.on('data', function(chunk) {
            body += chunk;

            if (body.length > 10000) {
                req.destroy();
            }
        });

        req.on('end', function() {
            var form = querystring.parse(body);
            console.log('Submitted fields:', Object.keys(form));
            console.log('Membership ID:', form.membership_type_id,
                        'Nusach ID:', form.nusach_id);
            saveRegistration(form, res);
        });

        return;
    }

    res.writeHead(404, {'Content-Type': 'text/plain'});
    res.end('Page not found.');

}).listen(8080, function() {
    console.log('Module 11 server: http://localhost:8080');
});