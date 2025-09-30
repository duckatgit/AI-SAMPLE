import { constants } from './constants.js';
import bcrypt from 'bcryptjs';
import crypto from 'crypto';
import jwt from 'jsonwebtoken';
import environment from '../../config/environment.js';
import dayjs from 'dayjs';

const utils = {
    sendSuccssResponse: (res, statusCode, message, data) => {
        res.status(statusCode).json({
            status: 1,
            message: message || 'Success',
            data: data || undefined,
        });
    },

    sendFailedResponse: (res, statusCode, message, data) => {
        res.status(statusCode).json({
            status: 0,
            message: message || 'Failed',
            data: data || undefined,
        });
    },

    isBlank: (str) => {
        return str === null || str === undefined || str === constants.BLANK;
    },

    generateJWTToken: (payload) => {
         
        const JWT_SECRET = environment.JWT_SECRET;
         
        const JWC_EXPIRE_TIME = environment.JWC_EXPIRE_TIME;


        try {
            const token = jwt.sign(payload, JWT_SECRET, { expiresIn: JWC_EXPIRE_TIME});
            return token;
        } catch (err) {
            console.error('Error generating JWT:', err);
            throw err;
        }
    },

    verifyJWTToken: (token) => {
         
        const JWT_SECRET = environment.JWT_SECRET;
        try {
            let docodedJWT = null;

            jwt.verify(token, JWT_SECRET, (err, decoded) => {
                if (err) {
                    return null;
                }
                docodedJWT = decoded;
            });

            return docodedJWT;
        } catch (err) {
            console.error('JWT verification error:', err);
            throw new Error('JWT verification error:', err);
            
        }
    },

    isStrongPassword: (password) => {
        const errors = [];

        if (!/[A-Z]/.test(password)) {errors.push('at least one uppercase letter');}
        if (!/[a-z]/.test(password)) {errors.push('at least one lowercase letter');}
        if (!/[0-9]/.test(password)) {errors.push('at least one number');}
        if (!/[^A-Za-z0-9]/.test(password)) {errors.push('at least one special character');}

        // Optional: add minimum length check
        if (password.length < 8) {errors.push('minimum 8 characters');}

        if (errors.length === 0) {return null;} // means strong password

        return `Weak password: must contain ${errors.join(', ')}.`;
    },

    hashPassword: async (password) => {
        try {
             
            const salt = await bcrypt.genSalt(Number(environment.SALT_ROUNDS));
            const hashedPassword = await bcrypt.hash(password, salt);
            return hashedPassword;
        } catch (error) {
            console.error('Error hashing password:', error);
            throw error;
        }
    },

    comparePassword: async (plainPassword, hashedPassword) => {
        try {
            return await bcrypt.compare(plainPassword, hashedPassword);
        } catch (error) {
            console.error('Error comparing passwords:', error);
            throw error;
        }
    },

    updateTimeInObject:(isExisting, dbObj) => {
        dbObj.modifiedOn = new Date();
        if(isExisting === constants.FALSE) {
            dbObj.createdOn = new Date();
        }
    },

    createHexToken: (token) => {
        return crypto.createHash('sha256').update(token).digest('hex');
    },

    getString: (str) => {
        if (typeof str !== 'string') {return str;}
        return str
            .replace(/<[^>]*>?/gm, '') // strip HTML tags
            .replace(/[&<>"'`]/g, (match) => { // escape special chars
                const escape = {
                    '&': '&amp;',
                    '<': '&lt;',
                    '>': '&gt;',
                    '"': '&quot;',
                    '\'': '&#x27;',
                    '`': '&#x60;',
                };
                return escape[match];
            })
            .trim();
    },

    sanitizeInput: (input) => {
        if (typeof input === 'string') {
            return utils.getString(input);
        } else if (Array.isArray(input)) {
            return input.map(utils.sanitizeInput);
        } else if (typeof input === 'object' && input !== null) {
            const sanitizedObj = {};
            for (const key in input) {
                sanitizedObj[key] = utils.sanitizeInput(input[key]);
            }
            return sanitizedObj;
        }
        return input;
    },
    isValidEmail: (email) => {
        // local-part per common rules (no leading/trailing dot, dots allowed inside)
        const localPart = '[A-Za-z0-9.!#$%&\'*+/=?^_`{|}~-]+(?:\\.[A-Za-z0-9.!#$%&\'*+/=?^_`{|}~-]+)*';
        // domain label: alnum, may contain hyphens (not start/end with -), 1..63 chars
        const domainLabel = '[A-Za-z0-9](?:[A-Za-z0-9-]{0,61}[A-Za-z0-9])?';
        // TLD: letters only, length 2..63
        const tld = '[A-Za-z]{2,63}';

        const regex = new RegExp(`^${localPart}@(?:${domainLabel}\\.)+${tld}$`);
        return regex.test(email);
    },

    getMonthsArray: (startMonth, endMonth) => {
        const start = dayjs(startMonth);
        const end = dayjs(endMonth);
        const months = [];
        let cursor = start.clone();
        while (cursor.isBefore(end) || cursor.isSame(end, 'month')) {
            months.push(cursor.format('YYYY-MM'));
            cursor = cursor.add(1, 'month');
        }

        return months;
    },

    toCamelCase: (str) => {
        return str
            .toLowerCase()
            .replace(/[^a-z0-9 ]+/g, ' ') // replace non-alphanumeric chars with space
            .split(' ')
            .filter(Boolean) // remove empty strings from multiple spaces
            .map((word, idx) => idx === 0 ? word : word[0].toUpperCase() + word.slice(1))
            .join('');
    },

};

export default utils;