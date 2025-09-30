import jwt from 'jsonwebtoken';
import environment from '../../config/environment.js';
import { responseCode, responseMsg } from '../Common/response.js';
import utils from '../Common/utils.js';
import { constants } from '../Common/constants.js';

// eslint-disable-next-line no-undef
const JWT_SECRET = environment.JWT_SECRET;
const APP_ENV = environment.APP_ENV;

/**
 * Express middleware to verify JWT token.
 * Looks for token in Authorization header: "Bearer <token>"
 */
function verifyJWT(req, res, next) {
    if(APP_ENV === constants.LOCAL) {
        next();
    }

    try {
        const authHeader = req.headers['authorization'];
        if (!authHeader) {
            return utils.sendFailedResponse(res, responseCode.BAD_REQUEST, responseMsg.AUTH_HEADER_MISSING);
        }

        console.log('>>>>>>>>>>>>>>authHeader: ', authHeader);

        const parts = authHeader.split(' ');
        if (parts.length !== 2 || parts[0] !== 'Bearer') {
            return utils.sendFailedResponse(res, responseCode.BAD_REQUEST, responseMsg.AUTH_HEADER_INVALID);
        }

        const token = parts[1];

        jwt.verify(token, JWT_SECRET, (err, decoded) => {
            if (err) {
                return utils.sendFailedResponse(res, responseCode.BAD_REQUEST, responseMsg.INVALID_TOKEN);
            }
            
            // Attach decoded payload to req for later use
            req.user = decoded;
            next();
        });
    } catch (err) {
        console.log('JWT verification error:', err);
        return utils.sendFailedResponse(res, responseCode.INTERNAL_SERVER_ERROR, responseMsg.INTERNAL_SERVER_ERROR);
    }
}

export default verifyJWT;
