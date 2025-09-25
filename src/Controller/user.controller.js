import userManager from '../manager/user.manager.js';
import utils from '../Common/utils.js';
import { responseCode, responseMsg } from '../Common/response.js';

const registerUser = async (req, res) => {
    try {
        console.log(`request received from ${req.originalUrl}, METHOD: ${req.method}: ${JSON.stringify(req.body)}`);

        if (!req) {
            return utils.sendFailedResponse(res, responseCode.BAD_REQUEST, responseMsg.BAD_REQUEST);
        }

        const resObj = await userManager.handleRegister(req.body, res);

        return resObj;
    } catch (error) {
        console.error(error);
        return utils.sendFailedResponse(res, responseCode.INTERNAL_SERVER_ERROR, responseMsg.INTERNAL_SERVER_ERROR);
    }
};

const signInUser = async (req, res) => {
    try {
        console.log(`request received from ${req.originalUrl}, METHOD: ${req.method}: ${JSON.stringify(req.body)}`);

        if (!req) {
            return utils.sendFailedResponse(res, responseCode.BAD_REQUEST, responseMsg.BAD_REQUEST);
        }

        const resObj = await userManager.handleSignIn(req.body, res);

        return resObj;

    } catch (error) {
        console.error(error);
        return utils.sendFailedResponse(res, responseCode.INTERNAL_SERVER_ERROR, responseMsg.INTERNAL_SERVER_ERROR);
    }
};

const verifyEmail = async (req, res) => {
    try {
        console.log(`request received from ${req.originalUrl}, METHOD: ${req.method}: ${JSON.stringify(req.params)}`);

        if (!req) {
            return utils.sendFailedResponse(res, responseCode.BAD_REQUEST, responseMsg.BAD_REQUEST);
        }

        const { token } = req.params;

        const resObj = await userManager.handleVerifyEmail(token, res);

        return resObj; 

    } catch (error) {
        console.error(error);
        return utils.sendFailedResponse(res, responseCode.INTERNAL_SERVER_ERROR, responseMsg.INTERNAL_SERVER_ERROR);
    }
};

const forgotPassword = async (req, res) => {
    try {
        console.log(`request received from ${req.originalUrl}, METHOD: ${req.method}: ${JSON.stringify(req.body)}`);

        if (!req) {
            return utils.sendFailedResponse(res, responseCode.BAD_REQUEST, responseMsg.BAD_REQUEST);
        }

        const resObj = await userManager.handleForgotPassword(req.body, res);

        return resObj;

    } catch (error) {
        console.error(error);
        return utils.sendFailedResponse(res, responseCode.INTERNAL_SERVER_ERROR, responseMsg.INTERNAL_SERVER_ERROR);
    }
};

const resetPassword = async (req, res) => {
    try {
        console.log(`request received from ${req.originalUrl}, METHOD: ${req.method}: ${JSON.stringify(req.body)}`);

        if (!req) {
            return utils.sendFailedResponse(res, responseCode.BAD_REQUEST, responseMsg.BAD_REQUEST);
        }

        const resObj = await userManager.handleResetPassword(req.body, res);

        return resObj;

    } catch (error) {
        console.error(error);
        return utils.sendFailedResponse(res, responseCode.INTERNAL_SERVER_ERROR, responseMsg.INTERNAL_SERVER_ERROR);
    }
};

const ResendLink = async (req, res) => {
    try {
        console.log(`request received from ${req.originalUrl}, METHOD: ${req.method}: ${JSON.stringify(req.body)}`);

        if (!req) {
            return utils.sendFailedResponse(res, responseCode.BAD_REQUEST, responseMsg.BAD_REQUEST);
        }

        const resObj = await userManager.handleResendLink(req.body, res);

        return resObj;

    } catch (error) {
        console.error(error);
        return utils.sendFailedResponse(res, responseCode.INTERNAL_SERVER_ERROR, responseMsg.INTERNAL_SERVER_ERROR);
    }
};

export default {
    registerUser,
    signInUser,
    verifyEmail,
    forgotPassword,
    resetPassword,
    ResendLink,
};