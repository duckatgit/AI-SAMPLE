
import { constants } from '../Common/constants.js';
import dbOperation from '../Common/dbOperation.js';
import { responseCode, responseMsg } from '../Common/response.js';
import utils from '../Common/utils.js';
import {UserModel} from '../Model/index.js';
import userRepository from '../Repository/user.repository.js';
import transporter from '../../config/emailTransporter.js';
import crypto from 'crypto';
import environment from '../../config/environment.js';
import generateUniqueId from '../Common/uniqueIdGenerator.js';


const handleRegister = async (body, res) => {
    const fieldList = ['name', 'email', 'userRole', 'password', 'confirmPassword'];
    
    const validate = sanitizeAndValidate(fieldList, body);

    if(validate.status === constants.FALSE) {
        return utils.sendFailedResponse(res, responseCode.BAD_REQUEST, validate.message);
    }

    const {name, email, userRole, password, confirmPassword} = body; 
    
    
    if(utils.isValidEmail(email) === false) {
        return utils.sendFailedResponse(res, responseCode.BAD_REQUEST, responseMsg.INVALID_EMAIL);
    }

    const isExistingUser = await userRepository.getUserByEmail(email);

    if(isExistingUser) {
        return utils.sendFailedResponse(res, responseCode.ALREADY_EXIST, responseMsg.EMAIL_ALREADY_EXIST);
    }

    if(password.length < constants.PASSWORD_MAX_LENGTH) {
        return utils.sendFailedResponse(res, responseCode.BAD_REQUEST, responseMsg.PASSWORD_LENGTH_ERROR);
    }

    if (password !== confirmPassword) {
        return utils.sendFailedResponse(res, responseCode.BAD_REQUEST, responseMsg.CONFIRM_PASSWORD_NOT_MATCHED);
    }
    
    const checkStrongPassword = utils.isStrongPassword(password);

    if(checkStrongPassword !== null) {
        return utils.sendFailedResponse(res, responseCode.BAD_REQUEST, checkStrongPassword); 
    }

    const hashedPassword = await utils.hashPassword(password);
    
    // Generate verification token
    const verificationExpires = Date.now() + 24 * 60 * 60 * 1000; // 24 hours
    const id = generateUniqueId('User'); 


    const data = {
        id,
        name,
        email,
        userRole,
        verificationExpires,
    };

    const verificationToken = utils.generateJWTToken(data);

    data.verificationToken = verificationToken;
    data.password = hashedPassword,

    utils.updateTimeInObject(constants.FALSE, data);

    const dbObject = {
        data,
        model:UserModel,
        type: constants.INSERT,
    };
    
    const result = await dbOperation.saveOrUpdateOne(dbObject);
    
    // Send verification email
    // eslint-disable-next-line no-undef
    const verifyUrl = `${environment.BACKEND_URL}/api/v1/auth/verifyEmail/${verificationToken}`;
    await sendVerificationEmail(email, verifyUrl);

    return utils.sendSuccssResponse(res, responseCode.SUCCESS, responseMsg.SIGN_UP_SUCCESS, result);

};

const handleSignIn = async (body, res) => {
    const fieldList = ['email', 'password'];
    
    const validate = sanitizeAndValidate(fieldList, body);

    if(validate.status === constants.FALSE) {
        return utils.sendFailedResponse(res, responseCode.BAD_REQUEST, validate.message);
    }

    const {email, password} = body;

    if(utils.isValidEmail(email) === false) {
        return utils.sendFailedResponse(res, responseCode.BAD_REQUEST, responseMsg.INVALID_EMAIL);
    }

    const existingUser = await userRepository.getUserByEmail(email);

    if (!existingUser) {
        return utils.sendFailedResponse(res, responseCode.UNAUTHORIZED, responseMsg.SIGN_IN_ERROR);
    }

    if (!existingUser.emailVerified === constants.FALSE) {
        return utils.sendFailedResponse(res, responseCode.UNAUTHORIZED, responseMsg.USER_NOT_VERIFY);
    }

    const passwordMatched = await utils.comparePassword(password, existingUser.password);

    if(passwordMatched) {
        const payload = {id:existingUser.id, 
            name: existingUser.name, 
            email: existingUser.email, 
            loginTime: Date(),
        };

        const token = utils.generateJWTToken(payload);
        const skippedFeildList = ['password', 'createdAt', 'modifiedAt'];

        const formattedObj = getformattedObject(existingUser.toJSON(), skippedFeildList);

        return utils.sendSuccssResponse(res, responseCode.SUCCESS, responseMsg.SUCCESS, {userData: formattedObj, token});

    }else{
        return utils.sendFailedResponse(res, responseCode.UNAUTHORIZED, responseMsg.SIGN_IN_ERROR);
    }

};

const handleVerifyEmail = async (token, res) => {
    try {
        token = utils.getString(token);

        if (!token) {
            return utils.sendFailedResponse(res,responseCode.UNAUTHORIZED,responseMsg.INVALID_TOKEN);
        }

        // Decode token
        const decoded = utils.verifyJWTToken(token, res);

        if(decoded === null) {
            return utils.sendFailedResponse(res,responseCode.UNAUTHORIZED,responseMsg.INVALID_TOKEN);
        }

        const existingUser = await userRepository.getUserByEmail(decoded.email);

        if(!existingUser) {
            return utils.sendFailedResponse(res, responseCode.NOT_FOUND, responseMsg.USER_NOT_FOUND);
        }

        // Expiry check
        if (existingUser.verificationExpires < Date.now()) {
            return utils.sendFailedResponse( res, responseCode.VALIDATION_ERROR,  responseMsg.LINK_EXPIRED);
        }

        existingUser.emailVerified = constants.TRUE;
        existingUser.verificationToken = null;
        existingUser.verificationExpires = null;
        utils.updateTimeInObject(constants.TRUE, existingUser);
        
        const dbObject = {
            data: existingUser.toJSON(),
            record: existingUser,
            type: constants.UPDATE,
        };


        await dbOperation.saveOrUpdateOne(dbObject);

        return utils.sendSuccssResponse(res, responseCode.SUCCESS, responseMsg.EMAIL_VERIFY_SUCCESS);   
        
    } catch (error) {
        console.error(error);
        return utils.sendFailedResponse(res, responseCode.INTERNAL_SERVER_ERROR, responseMsg.INTERNAL_SERVER_ERROR); 
    }
};

const handleForgotPassword = async (body, res) => {
    const fieldList = ['email'];
    
    const validate = sanitizeAndValidate(fieldList, body);

    if(validate.status === constants.FALSE) {
        return utils.sendFailedResponse(res, responseCode.BAD_REQUEST, validate.message);
    }

    const {email} = body;

    if(utils.isValidEmail(email) === false) {
        return utils.sendFailedResponse(res, responseCode.BAD_REQUEST, responseMsg.INVALID_EMAIL);
    }

    const existingUser = await userRepository.getUserByEmail(email);

    if(!existingUser) {
        return utils.sendFailedResponse(res, responseCode.NOT_FOUND, responseMsg.USER_NOT_FOUND);
    }

    // Generate reset token
    const resetToken = crypto.randomBytes(32).toString('hex');
    const resetTokenHash = utils.createHexToken(resetToken);

    existingUser.verificationToken = resetTokenHash;
    existingUser.verificationExpires = Date.now() + constants.PASSWORD_EXPIRE;
    utils.updateTimeInObject(constants.TRUE, existingUser);
    
    const dbObject = {
        data: existingUser.toJSON(),
        record: existingUser,
        type: constants.UPDATE,
    };


    await dbOperation.saveOrUpdateOne(dbObject);
    
    // eslint-disable-next-line no-undef
    const resetURL = `${environment.FRONTEND_URL}/api/v1/auth/reset-password/${resetToken}`;

    sendForgotPasswordEmail(existingUser.email, resetURL);

    return utils.sendSuccssResponse(res, responseCode.SUCCESS, responseMsg.PASSWORD_RESET_MAIL_SUCCESS, {token:resetToken});
};

const handleResetPassword = async (body, res) => {

    const fieldList = ['token', 'newPassword', 'confirmPassword'];
    
    const validate = sanitizeAndValidate(fieldList, body);

    if(validate.status === constants.FALSE) {
        return utils.sendFailedResponse(res, responseCode.BAD_REQUEST, validate.message);
    }

    const { token, newPassword, confirmPassword } = body;

    if(newPassword.length < constants.PASSWORD_MAX_LENGTH) {
        return utils.sendFailedResponse(res, responseCode.BAD_REQUEST, responseMsg.PASSWORD_LENGTH_ERROR);
    }

    if (newPassword !== confirmPassword) {
        return utils.sendFailedResponse(res, responseCode.BAD_REQUEST, responseMsg.CONFIRM_PASSWORD_NOT_MATCHED);
    }
    
    const checkStrongPassword = utils.isStrongPassword(newPassword);

    if(checkStrongPassword !== null) {
        return utils.sendFailedResponse(res, responseCode.BAD_REQUEST, checkStrongPassword); 
    }

    const resetTokenHash = utils.createHexToken(token);

    const existingUser = await userRepository.getUserByToken(resetTokenHash, Date.now());
    
    if(!existingUser) {
        return utils.sendFailedResponse(res, responseCode.BAD_REQUEST, 'Invalid or expired token');
    }

    if(resetTokenHash !== existingUser.verificationToken) {
        return utils.sendFailedResponse(res, responseCode.BAD_REQUEST, responseMsg.CONFIRM_PASSWORD_NOT_MATCHED);
    }

    const hashedPassword = await utils.hashPassword(newPassword);

    existingUser.password = hashedPassword;
    existingUser.verificationToken = null;
    existingUser.verificationExpires = null;
    utils.updateTimeInObject(constants.TRUE, existingUser);
    
    const dbObject = {
        data: existingUser,
        record: await userRepository.getUserById(existingUser.id),
        type: constants.UPDATE,
    };


    await dbOperation.saveOrUpdateOne(dbObject);

    return utils.sendSuccssResponse(res, responseCode.SUCCESS, responseMsg.PASSWORD_RESET_SUCCESS);;
};

const handleResendLink = async (body, res) => {
    const fieldList = ['email'];
    
    const validate = sanitizeAndValidate(fieldList, body);

    if(validate.status === constants.FALSE) {
        return utils.sendFailedResponse(res, responseCode.BAD_REQUEST, validate.message);
    }

    const {email} = body;

    if(utils.isValidEmail(email) === false) {
        return utils.sendFailedResponse(res, responseCode.BAD_REQUEST, responseMsg.INVALID_EMAIL);
    }

    const existingUser = await userRepository.getUserByEmail(email);

    if(!existingUser) {
        return utils.sendFailedResponse(res, responseCode.NOT_FOUND, responseMsg.USER_NOT_FOUND);
    }

    // Generate verification token
    const verificationExpires = Date.now() + 24 * 60 * 60 * 1000; // 24 hours
    const user = existingUser.toJSON();
    const data = {
        name: user.name,
        email: user.name,
        userRole: user.name,
        verificationExpires,
    };

    const verificationToken = utils.generateJWTToken(data);

    existingUser.verificationToken = verificationToken;
    existingUser.verificationExpires = Date.now() + constants.PASSWORD_EXPIRE;
    utils.updateTimeInObject(constants.FALSE, existingUser);
    
    const dbObject = {
        data: existingUser.toJSON(),
        record: existingUser,
        type: constants.UPDATE,
    };

    await dbOperation.saveOrUpdateOne(dbObject);

    // eslint-disable-next-line no-undef
    const verifyUrl = `${environment.BACKEND_URL}/api/v1/auth/verifyEmail/${verificationToken}`;
    await sendVerificationEmail(email, verifyUrl);

    return utils.sendSuccssResponse(res, responseCode.SUCCESS, 'Link Successfully Resend');
};

const getformattedObject = (obj, skippedFeildList) => {
    const formattedObj = {};

    for(const key of Object.keys(obj)) {
        if(skippedFeildList.includes(key) === false){
            formattedObj[key] = obj[key];
        }
    }

    return formattedObj;
};

const sendVerificationEmail = async (email, verifyUrl) => {
    try {
        await transporter.sendMail({
            // eslint-disable-next-line no-undef
            from: `" Underwrit X AI" <${environment.EMAIL_USER}>`,
            to: email,
            subject: 'Verify your email',
            html: `
                <div style="font-family: Arial, sans-serif; font-size:16px; line-height:1.5;">
                    <h3 style="font-size:24px; margin-bottom:16px;">Welcome to Underwrit X AI!</h3>
                    
                    <p style="font-size:18px; margin-bottom:12px;">
                        Click 
                        
                        <a href="${verifyUrl}" 
                        style="font-size:18px; color:#1a73e8; text-decoration:none; word-break:break-all;">
                            here
                        </a>
                        
                        to verify your email
                    </p>
                    
                    <p style="font-size:16px; margin-top:12px;">
                        This link will expire in 24 hours.
                    </p>
                </div>
            `,
        });

        return;
    } catch (error) {
        console.error(error);
        throw error;
    }
};

const sendForgotPasswordEmail = async (email, resetURL) => {
    try {
        await transporter.sendMail({
            // eslint-disable-next-line no-undef
            from: `"Underwrit X AI" <${environment.EMAIL_USER}>`,
            to: email,
            subject: 'Password Reset Request',
            html: `
                <div style="font-family: Arial, sans-serif; font-size:16px; line-height:1.5;">
                    <p style="font-size:18px; margin-bottom:12px;">
                        You requested to reset your password.
                    </p>

                    <p style="font-size:18px; margin-bottom:12px;">
                        Click 
                        <a href="${resetURL}" 
                        style="font-size:18px; color:#1a73e8; text-decoration:none;">
                        here
                        </a> 
                        to reset your password.
                    </p>

                    <p style="font-size:16px; margin-top:12px;">
                        This link expires in 1 hour.
                    </p>
                </div>
            `,
        });

        return;
    } catch (error) {
        console.error(error);
        throw error;
    }
};

const sanitizeAndValidate = (fieldList, body) => {

    let status = constants.TRUE;
    let message = constants.BLANK;

    for(const key of fieldList) {
        if (typeof body[key] !== 'string') {continue;}
        body[key] = utils.getString(body[key]);

        if(utils.isBlank(body[key]) === true){
            message = `${key} is required!`;
            status = constants.FALSE;
            break;
        }
    }

    if(status === constants.TRUE) {
        return {status};
    }else {
        return{
            status,
            message,
        };
    }
    
};

export default {
    handleRegister, 
    handleSignIn, 
    handleVerifyEmail, 
    handleForgotPassword,
    handleResetPassword,
    handleResendLink,
};
