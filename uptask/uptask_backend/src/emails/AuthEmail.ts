import { transporter } from "../config/nodemailer";

interface IEmail {
  email: string;
  name: string;
  token: string;
}

export class AuthEmail {
  static sendConfirmationEmail = async (user: IEmail) => {
    const info = await transporter.sendMail({
      from: "UpTask <admin@uptask.com>",
      to: user.email,
      subject: "UpTask - Confirma tu cuenta",
      text: "UpTask - Confirma tu cuenta",
      html: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; background-color: #f5f5f5;">
        <div style="background-color: #ffffff; padding: 20px; border-radius: 8px;">
          <h1 style="font-size: 20px; color: #333333; text-align: center;">Confirma tu cuenta</h1>
          <p>Hola: ${user.name}, has creado tu cuenta en <b>UpTask</b>, ya casi está todo listo, solo debes confirmar tu cuenta.</p>
          <p>Visita el siguiente enlace:</p>
          <p style="text-align: center; margin: 30px 0;">
            <a href="${process.env.FRONTEND_URL}/auth/confirm-account?token=${user.token}"
               style="display: inline-block; padding: 12px 24px; background-color: #4f46e5; color: #ffffff; text-decoration: none; border-radius: 6px;">
              Confirmar cuenta
            </a>
          </p>
          <p>E ingresa el código: <b>${user.token}</b></p>
          <p>Este token expira en 10 minutos.</p>
        </div>

        <p style="font-size: 12px; color: #999999; text-align: center; margin-top: 20px;">
          © ${new Date().getFullYear()} UpTask. Todos los derechos reservados.
        </p>
      </div>
    `,
    });

    console.log("Message sent", info.messageId);
  };

  static sendPasswordResetToken = async (user: IEmail) => {
    const info = await transporter.sendMail({
      from: "UpTask <admin@uptask.com>",
      to: user.email,
      subject: "UpTask - Reestablece tu password",
      text: "UpTask - Reestablece tu password",
      html: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; background-color: #f5f5f5;">
        <div style="background-color: #ffffff; padding: 20px; border-radius: 8px;">
          <h1 style="font-size: 20px; color: #333333; text-align: center;">Reestablece tu password</h1>
          <p>Hola: ${user.name}, has solicitado reestablecer tu password.</p>
          <p>Visita el siguiente enlace:</p>
          <p style="text-align: center; margin: 30px 0;">
            <a href="${process.env.FRONTEND_URL}/auth/new-password?token=${user.token}"
               style="display: inline-block; padding: 12px 24px; background-color: #4f46e5; color: #ffffff; text-decoration: none; border-radius: 6px;">
              Reestablecer password
            </a>
          </p>
          <p>E ingresa el código: <b>${user.token}</b></p>
          <p>Este token expira en 10 minutos.</p>
        </div>

        <p style="font-size: 12px; color: #999999; text-align: center; margin-top: 20px;">
          © ${new Date().getFullYear()} UpTask. Todos los derechos reservados.
        </p>
      </div>
    `,
    });

    console.log("Message sent", info.messageId);
  };
}
