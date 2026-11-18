/*
 * This page connects to the databse. 
 * Then, it displays a form for the user to fill in and saves the submitted information to the database. 
 * Finally, it displays all information from that table on the page.
*/

// Import needed modules
var http = require('http');
var fs = require('fs');
var url = require('url');
var mysql = require('mysql');

// Connect to the database 
var con = mysql.createConnection({
  host: "localhost",
  user: "root",
  password: "",
  database: "shul_flow"
});
  con.connect(function(err) {
  if (err) throw err;
  console.log("Connected!");
  });
  
// Create the server, display the form for user to fill in    
http.createServer(function (req, res){
   var q = url.parse(req.url, true);
   res.writeHead(200, {'Content-type': 'text/html'});
   fs.readFile("./register.html", function(err, data){
       if (err){
           res.writeHead(200, {'Content-Type': 'text/html'});
           return res.end("404 Not Found");
       }
    res.write(data);       
    if(q.pathname === "/submit"){
        var query = q.query;
        res.write("You have submitted:<br>");
        res.write("Name: " + query.first_name + " " + query.last_name);
        res.write("<br>Email Address: " + query.email);
        res.write("<br>Telephone Number: " + query.tel);
        res.write("<br>Account Password: " + query.password);
        res.write("<br>Membership Type: " + query.membership_type_id);
        res.write("<br>Nusach Type: " + query.nusach_type);
        res.write("<br>You agreed to receive email communications from our admins.");
        
        // Save the submitted information in the database 
        var sql2 = "INSERT INTO user_info(first_name, last_name, email, tel, password, membership_type_id, nusach_id)"
                + " VALUES (?, ?, ?, ?, ?, ?, ?)";

        con.query(sql2, [
            query.first_name,
            query.last_name,
            query.email,
            query.tel,
            query.password,
            query.membership_type_id,
            query.nusach_id
        ],function (err, result) {
        if (err) throw err;
        console.log("Added to the Database ");
        });
    }else{
        console.log("Not able to save information.");
    };
   });
   
   // select the information from the databse to display it. 
   var sql = "SELECT * FROM user_info";
   con.query(sql, function (err, result) {
       if (err) throw err;
   console.log("Database Information:");
   if (result){
        for (var i of result){
        res.write("First Name: " + i.first_name + "<br>Last Name: " + i.last_name +
            "<br>Email: " + i.email + "<br>Telephone #: " + i.tel + 
            "<br>First Name: " + i.first_name + "<br>Last Name: " + i.last_name+
            "<br>Password: " + i.password + "<br>Membership Type: " +
            i.membership_type_id + "<br>" + "<br>Nusach Type: " +
            i.nusach_id+ "<br><br>") ;
        };
    };
  });
}).listen(8080);
