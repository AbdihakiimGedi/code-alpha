const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();

const sampleProducts = [
    {
        name: 'Tesla Model S',
        description: 'Luxury electric sedan with cutting-edge technology and impressive range. Features include autopilot, panoramic glass roof, and 0-60 mph in 3.1 seconds.',
        price: 89990.00,
        imageUrl: 'https://images.unsplash.com/photo-1536700503339-1e4b06520771?w=800&h=600&fit=crop&auto=format'
    },
    {
        name: 'BMW X5',
        description: 'Premium SUV combining luxury and performance. Spacious interior, advanced driver assistance systems, and powerful engine options for an exceptional driving experience.',
        price: 65900.00,
        imageUrl: 'https://images.unsplash.com/photo-1555215695-3004980ad54e?w=800&h=600&fit=crop&auto=format'
    },
    {
        name: 'Mercedes-Benz C-Class',
        description: 'Compact luxury sedan with elegant design and sophisticated technology. Features premium materials, advanced safety systems, and smooth ride quality.',
        price: 44800.00,
        imageUrl: 'https://images.unsplash.com/photo-1618843479618-39b0bb21ab70?w=800&h=600&fit=crop&auto=format'
    },
    {
        name: 'Audi A4',
        description: 'Sporty luxury sedan with quattro all-wheel drive and premium interior. Combines performance, technology, and sophisticated design for discerning drivers.',
        price: 42000.00,
        imageUrl: 'https://images.unsplash.com/photo-1606664515524-ed2f786a0bd6?w=800&h=600&fit=crop&auto=format'
    },
    {
        name: 'Porsche 911',
        description: 'Iconic sports car with legendary performance and precision engineering. Delivers exhilarating driving dynamics and timeless design that enthusiasts love.',
        price: 106100.00,
        imageUrl: 'https://images.unsplash.com/photo-1503376780353-7e6692767b70?w=800&h=600&fit=crop&auto=format'
    },
    {
        name: 'Range Rover Sport',
        description: 'Luxury SUV designed for both on-road comfort and off-road capability. Premium interior, advanced terrain response system, and commanding presence.',
        price: 78900.00,
        imageUrl: 'https://images.unsplash.com/photo-1563720223186-d1d6e3e6b6a7?w=800&h=600&fit=crop&auto=format'
    }
];

async function main() {
    console.log('🌱 Starting database seeding...');

    // Clear existing products
    await prisma.product.deleteMany();
    console.log('🗑️  Cleared existing products');

    // Create sample products
    for (const product of sampleProducts) {
        await prisma.product.create({
            data: product
        });
    }
    console.log(`✅ Created ${sampleProducts.length} sample products`);

    console.log('🎉 Database seeding completed!');
}

main()
    .catch((e) => {
        console.error('❌ Error during seeding:', e);
        process.exit(1);
    })
    .finally(async () => {
        await prisma.$disconnect();
    });
