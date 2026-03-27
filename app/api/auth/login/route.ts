import { NextRequest, NextResponse } from "next/server"
import { authenticateUser, generateJWT } from "@/lib/database"

export async function POST(request: NextRequest) {
  try {
    const { email, password } = await request.json()

    if (!email || !password) {
      return NextResponse.json(
        { error: "Correo y contraseña son requeridos" },
        { status: 400 }
      )
    }

    // Authenticate user with hashed password verification
    const user = await authenticateUser(email, password)

    if (!user) {
      return NextResponse.json(
        { error: "Credenciales inválidas" },
        { status: 401 }
      )
    }

    const token = generateJWT({ id: user.id, email: user.email, name: user.name })

    return NextResponse.json({
      token,
      user: { id: user.id, name: user.name, email: user.email },
      message: "Inicio de sesión exitoso",
    })
  } catch {
    return NextResponse.json(
      { error: "Error interno del servidor" },
      { status: 500 }
    )
  }
}
