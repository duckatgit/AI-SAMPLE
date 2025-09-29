import { DataTypes } from 'sequelize';
import { sequelize } from '../../config/db.js';
import User from './user.model.js';
import Document from './documents.model.js';
import DealsHeader from './dealsHeader.model.js';
import DealsItem from './dealsItems.model.js';
import Chat from './chat.model.js';
import Message from './message.model.js';
import monthlyTransactionModel from './monthlyTransaction.model.js';

const UserModel = User(sequelize, DataTypes);
const DocumentModel = Document(sequelize, DataTypes);
const DealsHeaderModel = DealsHeader(sequelize, DataTypes);
const DealsItemsModel = DealsItem(sequelize, DataTypes);
const ChatModel = Chat(sequelize, DataTypes);
const MessageModel = Message(sequelize, DataTypes);
const MonthlyTransactionModel = monthlyTransactionModel(sequelize, DataTypes);

export {
    DocumentModel, 
    UserModel,
    DealsHeaderModel,
    DealsItemsModel,
    ChatModel,
    MessageModel,
    MonthlyTransactionModel, 
};