const jwt = require('jsonwebtoken');
require('dotenv').config();

module.exports = (req, res, next)=>{
   const token = req.headers.authorization;
    if(!token) {
        return res.status(401).json({
            error: "no exit token provided"
        })
    }

    try {
    const check = jwt.verify(token, process.env.SECRET);
    req.userId = check.userId;
    next();
    }
   
    catch{
            return res.status(401).json({
            error: "invalid token"
        })
    }
        
    
}