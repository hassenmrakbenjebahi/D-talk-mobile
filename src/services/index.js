// Import all services
import { authService } from './authService';
import { designerService } from './designerService';
import { designService } from './designService';
import { earningService } from './earningService';
import { imageService } from './imageService';
import { userService } from './userService';
import { notificationService } from './notificationService';
import { bankTransactionService } from './bankTransactionService';

// Export individual services
export { authService } from './authService';
export { designerService } from './designerService';
export { designService } from './designService';
export { earningService } from './earningService';
export { imageService } from './imageService';
export { userService } from './userService';
export { notificationService } from './notificationService';
export { bankTransactionService } from './bankTransactionService';

// Export default object with all services
export default {
  auth: authService,
  designer: designerService,
  design: designService,
  earning: earningService,
  image: imageService,
  user: userService,
  notification: notificationService,
  bankTransaction: bankTransactionService,
};