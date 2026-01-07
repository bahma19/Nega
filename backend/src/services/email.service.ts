import nodemailer from 'nodemailer';

const transporter = nodemailer.createTransport({
    host: process.env.EMAIL_HOST,
    port: Number(process.env.EMAIL_PORT),
    secure: process.env.EMAIL_SECURE === 'true',
    auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASS,
    },
});

export const sendOrderConfirmation = async (to: string, orderDetails: any) => {
    const mailOptions = {
        from: process.env.EMAIL_FROM,
        to,
        subject: 'Order Confirmation',
        text: `Your order has been confirmed. Details: ${JSON.stringify(orderDetails)}`,
    };

    try {
        await transporter.sendMail(mailOptions);
    } catch (error) {
        console.error('Error sending email:', error);
        throw new Error('Email could not be sent');
    }
};

export const sendNotification = async (to: string, message: string) => {
    const mailOptions = {
        from: process.env.EMAIL_FROM,
        to,
        subject: 'Notification',
        text: message,
    };

    try {
        await transporter.sendMail(mailOptions);
    } catch (error) {
        console.error('Error sending email:', error);
        throw new Error('Email could not be sent');
    }
};