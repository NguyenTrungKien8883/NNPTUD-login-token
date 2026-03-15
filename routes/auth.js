var express = require("express");
var router = express.Router();
let userController = require('../controllers/users')
let { RegisterValidator, ChangePasswordValidator, validatedResult } = require('../utils/validator')
let {CheckLogin} = require('../utils/authHandler')

// LOGIN
router.post('/login', async function (req, res, next) {
    let { username, password } = req.body;
    let result = await userController.QueryLogin(username, password);
    if (!result) {
        res.status(401).send({ message: "Thông tin đăng nhập không đúng" })
    } else {
        res.send({ token: result })
    }
})

// REGISTER
router.post('/register', RegisterValidator, validatedResult, async function (req, res, next) {
    let { username, password, email } = req.body;
    let newUser = await userController.CreateAnUser(
        username, password, email, '69b6231b3de61addb401ea26'  // role mặc định
    )
    res.send(newUser)
})

// CHANGE PASSWORD (yêu cầu đăng nhập + validate)
router.post('/changepassword', CheckLogin, ChangePasswordValidator, validatedResult, async function (req, res, next) {
    let { oldPassword, newPassword } = req.body;
    let success = await userController.ChangePassword(req.user._id, oldPassword, newPassword);
    
    if (success) {
        res.send({ message: "Đổi mật khẩu thành công" })
    } else {
        res.status(400).send({ message: "Mật khẩu cũ không đúng hoặc user không tồn tại" })
    }
})

// ME
router.get('/me', CheckLogin, function(req, res, next) {
    res.send(req.user)
})

module.exports = router;