let userController = require('../controllers/users')
let jwt = require('jsonwebtoken')
let fs = require('fs')

const publicKey = fs.readFileSync('./public.pem', 'utf8');

module.exports = {
    CheckLogin: async function (req, res, next) {
        try {
            let token = req.headers.authorization;
            if (!token || !token.startsWith("Bearer ")) {
                return res.status(403).send({ message: "Bạn chưa đăng nhập" })
            }
            token = token.split(' ')[1]

            let result = jwt.verify(token, publicKey, { algorithms: ['RS256'] });

            if (result.exp * 1000 < Date.now()) {
                return res.status(403).send({ message: "Token hết hạn" })
            }

            let getUser = await userController.GetUserById(result.id);
            if (!getUser) {
                return res.status(403).send({ message: "Bạn chưa đăng nhập" })
            } else {
                req.user = getUser;
                next();
            }
        } catch (error) {
            return res.status(403).send({ message: "Token không hợp lệ" })
        }
    }
}