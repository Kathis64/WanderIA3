import { NextRequest, NextResponse } from "next/server"
import { createUser, generateJWT } from "@/lib/database"

export async function POST(request: NextRequest) {
  try {
    const { name, email, password } = await request.json()

    if (!name || !email || !password) {
      return NextResponse.json(
        { error: "Todos los campos son requeridos" },
        { status: 400 }
      )
    }

    if (password.length < 6) {
      return NextResponse.json(
        { error: "La contraseña debe tener al menos 6 caracteres" },
        { status: 400 }
      )
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
    if (!emailRegex.test(email)) {
      return NextResponse.json(
        { error: "Correo electrónico inválido" },
        { status: 400 }
      )
    }

    // Create user with hashed password
    const user = await createUser(name, email, password)
    
    if (!user) {
      return NextResponse.json(
        { error: "El correo electrónico ya está registrado" },
        { status: 409 }
      )
    }

    const token = generateJWT({ id: user.id, email: user.email, name: user.name })

    return NextResponse.json({
      token,
      user: { id: user.id, name: user.name, email: user.email },
      message: "Registro exitoso",
    })
  } catch {
    return NextResponse.json(
      { error: "Error interno del servidor" },
      { status: 500 }
    )
  }
}
