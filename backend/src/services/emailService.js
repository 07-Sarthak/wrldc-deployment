const emailConfig = require('../config/email');
const logger = require('../utils/logger');

/**
 * Email Service
 * Handles all email notifications for the ticket system
 * Uses nodemailer with SMTP configuration
 */
class EmailService {
  /**
   * Send email
   * @param {Object} options - Email options
   * @param {string} options.to - Recipient email
   * @param {string} options.subject - Email subject
   * @param {string} options.html - HTML content
   */
  async sendEmail({ to, subject, html }) {
    try {
      // Check if transporter is available
      if (!emailConfig.transporter) {
        logger.warn('Email transporter not configured - email not sent', { to, subject });
        return { success: false, error: 'Email transporter not configured' };
      }

      const info = await emailConfig.transporter.sendMail({
        from: emailConfig.from,
        to,
        subject,
        html,
      });

      logger.info('Email sent successfully', { to, subject, messageId: info.messageId });
      return { success: true, messageId: info.messageId };
    } catch (error) {
      logger.error('Failed to send email:', { to, subject, error: error.message });
      // Don't throw - email failures shouldn't break the application
      return { success: false, error: error.message };
    }
  }

  /**
   * Send ticket submitted notification to Department Admin
   */
  async sendTicketSubmittedEmail(ticket, admin) {
    const subject = `[WRLDC Tickets] New Ticket Submitted - ${ticket.ticketNumber}`;

    const html = `
      <!DOCTYPE html>
      <html>
      <head>
        <style>
          body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
          .container { max-width: 600px; margin: 0 auto; padding: 20px; }
          .header { background-color: #2c3e50; color: white; padding: 20px; text-align: center; }
          .content { padding: 20px; background-color: #f9f9f9; }
          .ticket-details { background-color: white; padding: 15px; margin: 15px 0; border-left: 4px solid #3498db; }
          .detail-row { margin: 10px 0; }
          .label { font-weight: bold; color: #2c3e50; }
          .button { display: inline-block; padding: 12px 24px; background-color: #3498db; color: white; text-decoration: none; border-radius: 4px; margin: 20px 0; }
          .footer { text-align: center; padding: 20px; color: #7f8c8d; font-size: 12px; }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="header">
            <h2>New Ticket Submitted</h2>
          </div>
          <div class="content">
            <p>Dear ${admin.name},</p>
            <p>A new ticket has been submitted in your department.</p>
            
            <div class="ticket-details">
              <div class="detail-row"><span class="label">Ticket Number:</span> ${ticket.ticketNumber}</div>
              <div class="detail-row"><span class="label">Subject:</span> ${ticket.subject}</div>
              <div class="detail-row"><span class="label">Priority:</span> ${ticket.priority}</div>
              <div class="detail-row"><span class="label">Category:</span> ${ticket.category.name}</div>
              <div class="detail-row"><span class="label">Created By:</span> ${ticket.creator.name}</div>
              <div class="detail-row"><span class="label">Created At:</span> ${new Date(ticket.createdAt).toLocaleString()}</div>
            </div>

            <div class="detail-row">
              <span class="label">Description:</span>
              <p>${ticket.description}</p>
            </div>

            <a href="${process.env.FRONTEND_URL}/dept-admin/tickets/${ticket.id}" class="button">View and Assign Ticket</a>
          </div>
          <div class="footer">
            <p>This is an automated message from WRLDC Ticket Management System.</p>
            <p>Please do not reply to this email.</p>
          </div>
        </div>
      </body>
      </html>
    `;

    return this.sendEmail({ to: admin.email, subject, html });
  }

  /**
   * Send ticket assigned notification to Employee
   */
  async sendTicketAssignedEmail(ticket, employee, admin) {
    const subject = `[WRLDC Tickets] Ticket Assigned to You - ${ticket.ticketNumber}`;

    const html = `
      <!DOCTYPE html>
      <html>
      <head>
        <style>
          body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
          .container { max-width: 600px; margin: 0 auto; padding: 20px; }
          .header { background-color: #27ae60; color: white; padding: 20px; text-align: center; }
          .content { padding: 20px; background-color: #f9f9f9; }
          .ticket-details { background-color: white; padding: 15px; margin: 15px 0; border-left: 4px solid #27ae60; }
          .detail-row { margin: 10px 0; }
          .label { font-weight: bold; color: #2c3e50; }
          .button { display: inline-block; padding: 12px 24px; background-color: #27ae60; color: white; text-decoration: none; border-radius: 4px; margin: 20px 0; }
          .footer { text-align: center; padding: 20px; color: #7f8c8d; font-size: 12px; }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="header">
            <h2>Ticket Assigned to You</h2>
          </div>
          <div class="content">
            <p>Dear ${employee.name},</p>
            <p>A ticket has been assigned to you.</p>
            
            <div class="ticket-details">
              <div class="detail-row"><span class="label">Ticket Number:</span> ${ticket.ticketNumber}</div>
              <div class="detail-row"><span class="label">Subject:</span> ${ticket.subject}</div>
              <div class="detail-row"><span class="label">Priority:</span> ${ticket.priority}</div>
              <div class="detail-row"><span class="label">Category:</span> ${ticket.category.name}</div>
              <div class="detail-row"><span class="label">Assigned By:</span> ${admin.name}</div>
              <div class="detail-row"><span class="label">Assigned At:</span> ${new Date().toLocaleString()}</div>
            </div>

            <div class="detail-row">
              <span class="label">Description:</span>
              <p>${ticket.description}</p>
            </div>

            <a href="${process.env.FRONTEND_URL}/employee/tickets/${ticket.id}" class="button">View Ticket</a>
          </div>
          <div class="footer">
            <p>This is an automated message from WRLDC Ticket Management System.</p>
          </div>
        </div>
      </body>
      </html>
    `;

    return this.sendEmail({ to: employee.email, subject, html });
  }

  /**
   * Send ticket reassigned notification
   */
  async sendTicketReassignedEmail(ticket, newEmployee, previousEmployee, admin, reason) {
    // Email to previous employee
    const subjectPrev = `[WRLDC Tickets] Ticket Reassigned - ${ticket.ticketNumber}`;
    const htmlPrev = `
      <!DOCTYPE html>
      <html>
      <head>
        <style>
          body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
          .container { max-width: 600px; margin: 0 auto; padding: 20px; }
          .header { background-color: #e67e22; color: white; padding: 20px; text-align: center; }
          .content { padding: 20px; background-color: #f9f9f9; }
          .ticket-details { background-color: white; padding: 15px; margin: 15px 0; border-left: 4px solid #e67e22; }
          .detail-row { margin: 10px 0; }
          .label { font-weight: bold; color: #2c3e50; }
          .footer { text-align: center; padding: 20px; color: #7f8c8d; font-size: 12px; }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="header">
            <h2>Ticket Reassigned</h2>
          </div>
          <div class="content">
            <p>Dear ${previousEmployee.name},</p>
            <p>Ticket ${ticket.ticketNumber} has been reassigned to another employee.</p>
            
            <div class="ticket-details">
              <div class="detail-row"><span class="label">Ticket Number:</span> ${ticket.ticketNumber}</div>
              <div class="detail-row"><span class="label">Subject:</span> ${ticket.subject}</div>
              <div class="detail-row"><span class="label">Reassigned To:</span> ${newEmployee.name}</div>
              <div class="detail-row"><span class="label">Reassigned By:</span> ${admin.name}</div>
              <div class="detail-row"><span class="label">Reason:</span> ${reason || 'Not specified'}</div>
            </div>
          </div>
          <div class="footer">
            <p>This is an automated message from WRLDC Ticket Management System.</p>
          </div>
        </div>
      </body>
      </html>
    `;

    // Email to new employee (same as assignment email)
    await this.sendEmail({ to: previousEmployee.email, subject: subjectPrev, html: htmlPrev });
    return this.sendTicketAssignedEmail(ticket, newEmployee, admin);
  }

  /**
   * Send status changed notification to ticket creator
   */
  async sendStatusChangedEmail(ticket, creator, updatedBy, oldStatus, newStatus, comment = '') {
    const subject = `[WRLDC Tickets] Status Updated - ${ticket.ticketNumber}`;

    const html = `
      <!DOCTYPE html>
      <html>
      <head>
        <style>
          body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
          .container { max-width: 600px; margin: 0 auto; padding: 20px; }
          .header { background-color: #9b59b6; color: white; padding: 20px; text-align: center; }
          .content { padding: 20px; background-color: #f9f9f9; }
          .ticket-details { background-color: white; padding: 15px; margin: 15px 0; border-left: 4px solid #9b59b6; }
          .detail-row { margin: 10px 0; }
          .label { font-weight: bold; color: #2c3e50; }
          .status-change { background-color: #ecf0f1; padding: 10px; margin: 10px 0; border-radius: 4px; }
          .button { display: inline-block; padding: 12px 24px; background-color: #9b59b6; color: white; text-decoration: none; border-radius: 4px; margin: 20px 0; }
          .footer { text-align: center; padding: 20px; color: #7f8c8d; font-size: 12px; }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="header">
            <h2>Ticket Status Updated</h2>
          </div>
          <div class="content">
            <p>Dear ${creator.name},</p>
            <p>Your ticket status has been updated.</p>
            
            <div class="ticket-details">
              <div class="detail-row"><span class="label">Ticket Number:</span> ${ticket.ticketNumber}</div>
              <div class="detail-row"><span class="label">Subject:</span> ${ticket.subject}</div>
              <div class="status-change">
                <span class="label">Previous Status:</span> ${oldStatus}<br>
                <span class="label">New Status:</span> ${newStatus}
              </div>
              <div class="detail-row"><span class="label">Updated By:</span> ${updatedBy.name}</div>
              <div class="detail-row"><span class="label">Updated At:</span> ${new Date().toLocaleString()}</div>
            </div>

            ${comment ? `<div class="detail-row"><span class="label">Comment:</span><p>${comment}</p></div>` : ''}

            <a href="${process.env.FRONTEND_URL}/employee/tickets/${ticket.id}" class="button">View Ticket</a>
          </div>
          <div class="footer">
            <p>This is an automated message from WRLDC Ticket Management System.</p>
          </div>
        </div>
      </body>
      </html>
    `;

    return this.sendEmail({ to: creator.email, subject, html });
  }

  /**
   * Send ticket sent back notification to creator
   */
  async sendTicketRejectedEmail(ticket, creator, rejectedBy, reason) {
    const subject = `[WRLDC Tickets] Ticket Sent Back - ${ticket.ticketNumber}`;

    const html = `
      <!DOCTYPE html>
      <html>
      <head>
        <style>
          body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
          .container { max-width: 600px; margin: 0 auto; padding: 20px; }
          .header { background-color: #e74c3c; color: white; padding: 20px; text-align: center; }
          .content { padding: 20px; background-color: #f9f9f9; }
          .ticket-details { background-color: white; padding: 15px; margin: 15px 0; border-left: 4px solid #e74c3c; }
          .detail-row { margin: 10px 0; }
          .label { font-weight: bold; color: #2c3e50; }
          .reason-box { background-color: #ffe5e5; padding: 15px; margin: 15px 0; border-radius: 4px; }
          .button { display: inline-block; padding: 12px 24px; background-color: #e74c3c; color: white; text-decoration: none; border-radius: 4px; margin: 20px 0; }
          .footer { text-align: center; padding: 20px; color: #7f8c8d; font-size: 12px; }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="header">
            <h2>Ticket Sent Back</h2>
          </div>
          <div class="content">
            <p>Dear ${creator.name},</p>
            <p>Your ticket has been sent back.</p>
            
            <div class="ticket-details">
              <div class="detail-row"><span class="label">Ticket Number:</span> ${ticket.ticketNumber}</div>
              <div class="detail-row"><span class="label">Subject:</span> ${ticket.subject}</div>
              <div class="detail-row"><span class="label">Sent Back By:</span> ${rejectedBy.name}</div>
              <div class="detail-row"><span class="label">Sent Back At:</span> ${new Date().toLocaleString()}</div>
            </div>

            <div class="reason-box">
              <span class="label">Reason:</span>
              <p>${reason}</p>
            </div>

            <p>If you believe this was done in error, please contact your department admin.</p>

            <a href="${process.env.FRONTEND_URL}/employee/tickets/${ticket.id}" class="button">View Ticket</a>
          </div>
          <div class="footer">
            <p>This is an automated message from WRLDC Ticket Management System.</p>
          </div>
        </div>
      </body>
      </html>
    `;

    return this.sendEmail({ to: creator.email, subject, html });
  }
}

module.exports = new EmailService();
