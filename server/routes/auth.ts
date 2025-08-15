import { RequestHandler } from "express";
import jwt from "jsonwebtoken";
import bcrypt from "bcryptjs";
import { UserService, supabaseAdmin } from '../services/supabase.js';
import { z } from 'zod';

const JWT_SECRET = process.env.JWT_SECRET || "your-super-secret-jwt-key";

// Validation schemas
const loginSchema = z.object({
  email: z.string().email('Email tidak sah'),
  password: z.string().min(6, 'Kata laluan mestilah sekurang-kurangnya 6 aksara')
});

const registerSchema = z.object({
  email: z.string().email('Email tidak sah'),
  password: z.string().min(6, 'Kata laluan mestilah sekurang-kurangnya 6 aksara'),
  name: z.string().min(2, 'Nama mestilah sekurang-kurangnya 2 aksara'),
  phone: z.string().optional()
});

export const login: RequestHandler = async (req, res) => {
  try {
    const { email, password } = req.body;
    console.log(`Login attempt for email: ${email}`);
    console.log('Request body:', { email: email, passwordLength: password?.length });

    // Validate input
    const validation = loginSchema.safeParse({ email, password });
    if (!validation.success) {
      console.log('Validation failed:', validation.error.errors);
      const errorMessage = validation.error.errors[0].message;
      console.log('Sending validation error response:', errorMessage);
      return res.status(400).json({
        success: false,
        message: errorMessage
      });
    }

    // Demo credentials for testing - treat as regular user
    if (email === "admin@mybott.my" && password === "admin119") {
      const demoUser = {
        id: "demo-user-1",
        email: email,
        name: "Demo User",
        role: "user",
        plan: "free",
        status: "active"
      };

      const token = jwt.sign(
        {
          userId: demoUser.id,
          email: demoUser.email,
          role: "user"
        },
        JWT_SECRET,
        { expiresIn: "7d" }
      );

      return res.json({
        success: true,
        token,
        user: {
          id: demoUser.id,
          email: demoUser.email,
          name: demoUser.name,
          role: "user",
          plan: demoUser.plan,
          status: demoUser.status
        }
      });
    }

    // For regular users, check if Supabase is configured
    if (!supabaseAdmin) {
      console.log('Supabase not configured, using fallback authentication');

      // In development mode, allow any valid email/password combination
      if (process.env.NODE_ENV === 'development') {
        // Basic email validation
        if (!email || !password || password.length < 6) {
          return res.status(400).json({
            success: false,
            message: 'Email dan kata laluan diperlukan (minimum 6 aksara)'
          });
        }

        const regularUser = {
          id: `user_${Date.now()}`,
          email: email,
          name: email.split("@")[0].charAt(0).toUpperCase() + email.split("@")[0].slice(1),
          role: "user",
          plan: "free",
          status: "active"
        };

        const token = jwt.sign(
          {
            userId: regularUser.id,
            email: regularUser.email,
            role: regularUser.role
          },
          JWT_SECRET,
          { expiresIn: "7d" }
        );

        return res.json({
          success: true,
          token,
          user: regularUser
        });
      } else {
        // In production, require proper Supabase configuration
        return res.status(500).json({
          success: false,
          message: 'Sistem tidak dikonfigurasi dengan betul. Sila hubungi admin.'
        });
      }
    }

    // Use Supabase Auth for regular users when configured
    try {
      const { data, error } = await supabaseAdmin.auth.signInWithPassword({
        email,
        password
      });

      if (error) {
        console.error('Supabase auth error:', error);

        // Provide more specific error messages
        let errorMessage = 'Email atau kata laluan tidak betul';
        if (error.message.includes('Invalid login credentials')) {
          errorMessage = 'Email atau kata laluan tidak betul';
        } else if (error.message.includes('Email not confirmed')) {
          errorMessage = 'Sila sahkan email anda terlebih dahulu';
        } else if (error.message.includes('Too many requests')) {
          errorMessage = 'Terlalu banyak percubaan. Sila cuba lagi kemudian';
        }

        return res.status(400).json({
          success: false,
          message: errorMessage
        });
      }

      const user = data.user;
      if (!user) {
        return res.status(401).json({
          success: false,
          message: 'Gagal untuk log masuk'
        });
      }

      // Get or create user details in database
      let userDetails;
      try {
        userDetails = await UserService.getUserById(user.id);
      } catch (error) {
        // Create user record if it doesn't exist
        userDetails = await UserService.createUser({
          email: user.email!,
          name: user.user_metadata?.name || user.email!.split('@')[0],
          plan: 'free',
          status: 'active',
          settings: {}
        });
      }

      const token = jwt.sign(
        {
          userId: userDetails.id,
          email: userDetails.email,
          supabaseUserId: user.id,
          role: userDetails.settings?.role || 'user'
        },
        JWT_SECRET,
        { expiresIn: '7d' }
      );

      res.json({
        success: true,
        token,
        user: {
          id: userDetails.id,
          email: userDetails.email,
          name: userDetails.name,
          plan: userDetails.plan,
          status: userDetails.status,
          role: userDetails.settings?.role || 'user'
        },
        supabaseSession: data.session
      });
    } catch (supabaseError) {
      console.error('Supabase authentication failed:', supabaseError);
      // Fallback to simple authentication
      const regularUser = {
        id: `user_${Date.now()}`,
        email: email,
        name: email.split("@")[0].charAt(0).toUpperCase() + email.split("@")[0].slice(1),
        role: "user",
        plan: "free",
        status: "active"
      };

      const token = jwt.sign(
        {
          userId: regularUser.id,
          email: regularUser.email,
          role: regularUser.role
        },
        JWT_SECRET,
        { expiresIn: "7d" }
      );

      return res.json({
        success: true,
        token,
        user: regularUser
      });
    }

  } catch (error) {
    console.error('Login error:', error);
    console.error('Error stack:', error instanceof Error ? error.stack : 'No stack trace');

    // Ensure we always send a valid JSON response
    try {
      res.status(500).json({
        success: false,
        message: 'Ralat sistem. Sila cuba lagi'
      });
    } catch (responseError) {
      console.error('Failed to send error response:', responseError);
      // Last resort - send plain text
      res.status(500).send('Server Error');
    }
  }
};

export const register: RequestHandler = async (req, res) => {
  try {
    const { email, password, name, phone } = req.body;
    console.log(`Register attempt for email: ${email}`);

    // Validate input
    const validation = registerSchema.safeParse({ email, password, name, phone });
    if (!validation.success) {
      return res.status(400).json({
        success: false,
        message: validation.error.errors[0].message
      });
    }

    // Check if user already exists
    try {
      const existingUser = await UserService.getUserByEmail(email);
      if (existingUser) {
        return res.status(400).json({
          success: false,
          message: 'Email ini sudah berdaftar'
        });
      }
    } catch (error) {
      // User doesn't exist, continue with registration
    }

    // Create user in Supabase Auth
    const { data, error } = await supabaseAdmin.auth.signUp({
      email,
      password,
      options: {
        data: {
          name,
          phone
        }
      }
    });

    if (error) {
      console.error('Supabase registration error:', error);
      return res.status(400).json({
        success: false,
        message: error.message === 'User already registered' 
          ? 'Email ini sudah berdaftar' 
          : 'Gagal mendaftar. Sila cuba lagi'
      });
    }

    const user = data.user;
    if (!user) {
      return res.status(400).json({
        success: false,
        message: 'Gagal mendaftar pengguna'
      });
    }

    // Create user record in database
    const userDetails = await UserService.createUser({
      email,
      name,
      phone,
      plan: 'free',
      status: 'active',
      settings: {}
    });

    // Generate JWT token
    const token = jwt.sign(
      { 
        userId: userDetails.id, 
        email: userDetails.email,
        supabaseUserId: user.id,
        role: 'user'
      },
      JWT_SECRET,
      { expiresIn: '7d' }
    );

    res.status(201).json({
      success: true,
      token,
      user: {
        id: userDetails.id,
        email: userDetails.email,
        name: userDetails.name,
        plan: userDetails.plan,
        status: userDetails.status,
        role: 'user'
      },
      message: 'Pendaftaran berjaya! Sila semak email untuk pengesahan.'
    });

  } catch (error) {
    console.error('Registration error:', error);
    res.status(500).json({
      success: false,
      message: 'Ralat sistem. Sila cuba lagi'
    });
  }
};

export const me: RequestHandler = async (req, res) => {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      return res.status(401).json({
        success: false,
        message: "Token tidak disediakan"
      });
    }

    const token = authHeader.substring(7);

    try {
      const decoded = jwt.verify(token, JWT_SECRET) as any;

      // Try to get user details from database if Supabase is configured
      if (supabaseAdmin) {
        try {
          const userDetails = await UserService.getUserById(decoded.userId);

          if (!userDetails) {
            return res.status(404).json({
              success: false,
              message: "Pengguna tidak dijumpai"
            });
          }

          return res.json({
            success: true,
            user: {
              id: userDetails.id,
              email: userDetails.email,
              name: userDetails.name,
              plan: userDetails.plan,
              status: userDetails.status,
              role: userDetails.settings?.role || 'user',
              createdAt: userDetails.created_at,
              settings: userDetails.settings
            }
          });
        } catch (dbError) {
          console.error('Database error:', dbError);
          // Fall through to simple user response
        }
      }

      // Fallback to token data when Supabase not configured
      const user = {
        id: decoded.userId,
        email: decoded.email,
        name: decoded.email?.split("@")[0].charAt(0).toUpperCase() + decoded.email?.split("@")[0].slice(1) || "User",
        role: decoded.role || "user",
        plan: "free",
        status: "active"
      };

      res.json({
        success: true,
        user: user
      });

    } catch (jwtError) {
      return res.status(401).json({
        success: false,
        message: "Token tidak sah"
      });
    }
  } catch (error) {
    console.error("Auth check error:", error);
    res.status(500).json({
      success: false,
      message: "Ralat sistem"
    });
  }
};

export const logout: RequestHandler = async (req, res) => {
  try {
    // If we have a Supabase session, sign out from Supabase too
    const authHeader = req.headers.authorization;
    if (authHeader && authHeader.startsWith("Bearer ")) {
      const token = authHeader.substring(7);
      try {
        const decoded = jwt.verify(token, JWT_SECRET) as any;
        if (decoded.supabaseUserId) {
          // Sign out from Supabase (this will invalidate the session)
          await supabaseAdmin.auth.signOut();
        }
      } catch (error) {
        // Ignore JWT errors during logout
      }
    }

    res.json({
      success: true,
      message: "Berjaya log keluar"
    });
  } catch (error) {
    console.error('Logout error:', error);
    res.json({
      success: true,
      message: "Berjaya log keluar"
    });
  }
};

export const changePassword: RequestHandler = async (req, res) => {
  try {
    const { currentPassword, newPassword } = req.body;
    const user = (req as any).user;

    if (!currentPassword || !newPassword) {
      return res.status(400).json({
        success: false,
        message: 'Kata laluan semasa dan baru diperlukan'
      });
    }

    if (newPassword.length < 6) {
      return res.status(400).json({
        success: false,
        message: 'Kata laluan baru mestilah sekurang-kurangnya 6 aksara'
      });
    }

    // Update password in Supabase Auth
    if (user.supabaseUserId) {
      const { error } = await supabaseAdmin.auth.updateUser({
        password: newPassword
      });

      if (error) {
        return res.status(400).json({
          success: false,
          message: 'Gagal menukar kata laluan'
        });
      }
    }

    res.json({
      success: true,
      message: 'Kata laluan berjaya ditukar'
    });

  } catch (error) {
    console.error('Change password error:', error);
    res.status(500).json({
      success: false,
      message: 'Ralat sistem'
    });
  }
};

export const forgotPassword: RequestHandler = async (req, res) => {
  try {
    const { email } = req.body;

    if (!email) {
      return res.status(400).json({
        success: false,
        message: 'Email diperlukan'
      });
    }

    // Send password reset email through Supabase
    const { error } = await supabaseAdmin.auth.resetPasswordForEmail(email, {
      redirectTo: `${process.env.FRONTEND_URL || 'http://localhost:3000'}/reset-password`
    });

    if (error) {
      console.error('Password reset error:', error);
      return res.status(400).json({
        success: false,
        message: 'Gagal menghantar email reset kata laluan'
      });
    }

    res.json({
      success: true,
      message: 'Email reset kata laluan telah dihantar. Sila semak inbox anda.'
    });

  } catch (error) {
    console.error('Forgot password error:', error);
    res.status(500).json({
      success: false,
      message: 'Ralat sistem'
    });
  }
};

// Middleware to protect routes
export const authenticateToken: RequestHandler = async (req, res, next) => {
  const authHeader = req.headers.authorization;

  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    return res.status(401).json({
      success: false,
      message: "Akses ditolak. Token tidak disediakan."
    });
  }

  const token = authHeader.substring(7);

  try {
    const decoded = jwt.verify(token, JWT_SECRET) as any;

    // Try to get fresh user data if Supabase is configured
    if (supabaseAdmin) {
      try {
        const userDetails = await UserService.getUserById(decoded.userId);

        if (!userDetails) {
          return res.status(401).json({
            success: false,
            message: "Pengguna tidak dijumpai"
          });
        }

        if (userDetails.status !== 'active') {
          return res.status(401).json({
            success: false,
            message: "Akaun anda tidak aktif. Sila hubungi sokongan."
          });
        }

        // Attach user to request
        (req as any).user = {
          ...decoded,
          userId: decoded.userId || decoded.id,
          id: decoded.id || decoded.userId,
          role: userDetails.settings?.role || 'user',
          plan: userDetails.plan,
          status: userDetails.status
        };
      } catch (dbError) {
        console.log("Database error in auth middleware:", dbError.message);
        // Fall through to token-only auth
      }
    }

    // Fallback to token-only auth when Supabase not configured
    if (!supabaseAdmin || !(req as any).user) {
      // Attach user data from token
      (req as any).user = {
        ...decoded,
        userId: decoded.userId || decoded.id,
        id: decoded.id || decoded.userId,
        role: decoded.role || 'user',
        plan: decoded.plan || 'free',
        status: 'active'
      };
    }

    next();
  } catch (error) {
    console.log("JWT verification failed:", error.message);
    res.status(401).json({
      success: false,
      message: "Token tidak sah"
    });
  }
};



// Middleware to check plan requirements
export const requirePlan = (requiredPlans: string[]) => {
  return (req: any, res: any, next: any) => {
    const user = req.user;
    
    if (!user || !requiredPlans.includes(user.plan)) {
      return res.status(403).json({
        success: false,
        message: "Sila naik taraf pelan anda untuk menggunakan ciri ini."
      });
    }
    
    next();
  };
};
