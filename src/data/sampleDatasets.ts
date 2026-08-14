import { SampleDatasetOption } from '../types';

export const SAMPLE_DATASETS: SampleDatasetOption[] = [
  {
    id: 'ecommerce-sales',
    title: 'Global Retail & E-Commerce Sales',
    category: 'Sales & E-Commerce',
    description: 'Transaction records containing Order Dates, Product Categories, Customer Segments, Revenue, Profit, and Regions.',
    rowCount: 50,
    csvContent: `Order_ID,Order_Date,Category,Sub_Category,Region,Customer_Segment,Revenue,Profit,Units_Sold,Discount_Pct
ORD-1001,2025-01-15,Technology,Laptops,North America,Enterprise,2499.00,624.75,2,0.05
ORD-1002,2025-01-18,Furniture,Office Chairs,Europe,Consumer,389.50,97.38,3,0.10
ORD-1003,2025-01-22,Office Supplies,Binders,Asia-Pacific,Small Business,45.20,18.08,12,0.00
ORD-1004,2025-02-01,Technology,Smartphones,North America,Consumer,1199.00,359.70,1,0.00
ORD-1005,2025-02-05,Furniture,Desks,Latin America,Enterprise,850.00,170.00,2,0.15
ORD-1006,2025-02-12,Technology,Monitors,Europe,Enterprise,540.00,162.00,2,0.05
ORD-1007,2025-02-20,Office Supplies,Paper,North America,Consumer,28.90,8.67,10,0.00
ORD-1008,2025-03-02,Technology,Laptops,Asia-Pacific,Enterprise,3200.00,800.00,2,0.10
ORD-1009,2025-03-10,Furniture,Bookcases,Europe,Consumer,420.00,63.00,1,0.20
ORD-1010,2025-03-15,Office Supplies,Pens & Ink,North America,Small Business,65.00,26.00,25,0.00
ORD-1011,2025-03-25,Technology,Accessories,Latin America,Consumer,189.00,75.60,4,0.00
ORD-1012,2025-04-02,Furniture,Office Chairs,North America,Enterprise,780.00,195.00,4,0.05
ORD-1013,2025-04-08,Technology,Smartphones,Europe,Small Business,2398.00,719.40,2,0.00
ORD-1014,2025-04-14,Office Supplies,Storage,Asia-Pacific,Consumer,145.00,43.50,3,0.10
ORD-1015,2025-04-20,Technology,Monitors,North America,Enterprise,1080.00,324.00,4,0.05
ORD-1016,2025-05-01,Furniture,Desks,Europe,Enterprise,1250.00,250.00,2,0.10
ORD-1017,2025-05-09,Office Supplies,Binders,North America,Consumer,89.50,35.80,15,0.00
ORD-1018,2025-05-18,Technology,Laptops,Latin America,Enterprise,4500.00,1125.00,3,0.05
ORD-1019,2025-05-25,Furniture,Bookcases,North America,Consumer,650.00,97.50,2,0.15
ORD-1020,2025-06-03,Technology,Smartphones,Asia-Pacific,Consumer,1799.00,539.70,2,0.00
ORD-1021,2025-06-11,Office Supplies,Paper,Europe,Small Business,95.00,28.50,20,0.00
ORD-1022,2025-06-19,Technology,Accessories,North America,Enterprise,340.00,136.00,5,0.00
ORD-1023,2025-06-28,Furniture,Office Chairs,Latin America,Consumer,520.00,104.00,2,0.10
ORD-1024,2025-07-04,Technology,Monitors,Asia-Pacific,Small Business,810.00,243.00,3,0.00
ORD-1025,2025-07-12,Office Supplies,Storage,North America,Enterprise,320.00,96.00,4,0.05
ORD-1026,2025-07-20,Technology,Laptops,Europe,Consumer,1850.00,462.50,1,0.00
ORD-1027,2025-07-29,Furniture,Desks,North America,Enterprise,1900.00,380.00,3,0.10
ORD-1028,2025-08-05,Office Supplies,Pens & Ink,Europe,Consumer,42.00,16.80,10,0.00
ORD-1029,2025-08-14,Technology,Smartphones,Latin America,Small Business,1299.00,389.70,1,0.00
ORD-1030,2025-08-22,Furniture,Bookcases,Asia-Pacific,Enterprise,880.00,132.00,2,0.15
ORD-1031,2025-09-02,Technology,Accessories,Europe,Consumer,215.00,86.00,3,0.00
ORD-1032,2025-09-10,Office Supplies,Binders,North America,Small Business,112.00,44.80,18,0.00
ORD-1033,2025-09-18,Technology,Monitors,Latin America,Consumer,590.00,177.00,2,0.05
ORD-1034,2025-09-27,Furniture,Office Chairs,North America,Enterprise,1200.00,300.00,5,0.00
ORD-1035,2025-10-05,Technology,Laptops,Asia-Pacific,Enterprise,5100.00,1275.00,3,0.10
ORD-1036,2025-10-14,Office Supplies,Paper,North America,Consumer,54.00,16.20,12,0.00
ORD-1037,2025-10-22,Furniture,Desks,Europe,Consumer,720.00,144.00,1,0.05
ORD-1038,2025-11-01,Technology,Smartphones,North America,Enterprise,3597.00,1079.10,3,0.00
ORD-1039,2025-11-09,Office Supplies,Storage,Latin America,Small Business,190.00,57.00,2,0.00
ORD-1040,2025-11-18,Technology,Accessories,Asia-Pacific,Consumer,295.00,118.00,4,0.00
ORD-1041,2025-11-26,Furniture,Office Chairs,Europe,Enterprise,950.00,237.50,3,0.05
ORD-1042,2025-12-03,Technology,Monitors,North America,Small Business,1350.00,405.00,4,0.00
ORD-1043,2025-12-10,Office Supplies,Pens & Ink,North America,Consumer,78.00,31.20,20,0.00
ORD-1044,2025-12-15,Furniture,Bookcases,Latin America,Consumer,510.00,76.50,1,0.15
ORD-1045,2025-12-20,Technology,Laptops,North America,Enterprise,6400.00,1600.00,4,0.05
ORD-1046,2025-12-24,Technology,Smartphones,Europe,Consumer,1250.00,375.00,1,0.00
ORD-1047,2025-12-28,Office Supplies,Binders,Asia-Pacific,Small Business,62.00,24.80,8,0.00
ORD-1048,2025-12-29,Furniture,Desks,North America,Consumer,980.00,196.00,1,0.00
ORD-1049,2025-12-30,Technology,Accessories,Europe,Enterprise,450.00,180.00,6,0.00
ORD-1050,2025-12-31,Technology,Monitors,Asia-Pacific,Enterprise,1620.00,486.00,4,0.10`,
  },
  {
    id: 'saas-metrics',
    title: 'SaaS Subscription & Customer Growth',
    category: 'Product & SaaS',
    description: 'Accounts, Subscription Tiers, Monthly Recurring Revenue (MRR), Churn Risk, NPS Score, and Usage Activity.',
    rowCount: 40,
    csvContent: `Account_ID,Company_Name,Plan_Tier,Signup_Date,MRR_USD,Active_Seats,NPS_Score,Churn_Risk,Region,Industry
ACC-201,Apex Digital,Enterprise,2024-03-12,4800,95,9,Low,North America,Finance
ACC-202,Nova Labs,Pro,2024-04-19,1200,24,8,Low,Europe,Healthcare
ACC-203,Starlight Media,Starter,2024-05-02,299,6,6,Medium,North America,Media
ACC-204,Quantum Systems,Enterprise,2024-05-20,6500,140,10,Low,North America,Technology
ACC-205,Helix Biotech,Pro,2024-06-11,1500,30,7,Medium,Europe,Biotech
ACC-206,Pulse Commerce,Starter,2024-06-25,350,8,5,High,Latin America,E-Commerce
ACC-207,Vortex Games,Enterprise,2024-07-09,5200,110,9,Low,Asia-Pacific,Gaming
ACC-208,Beacon AI,Pro,2024-07-28,1800,35,8,Low,North America,Technology
ACC-209,Crest Financial,Enterprise,2024-08-14,7200,160,9,Low,Europe,Finance
ACC-210,Zenith Health,Pro,2024-08-30,1400,28,6,Medium,North America,Healthcare
ACC-211,Solstice Logistics,Starter,2024-09-12,450,10,4,High,Latin America,Logistics
ACC-212,AeroSpace Dynamics,Enterprise,2024-09-29,8900,210,10,Low,North America,Aerospace
ACC-213,Echo Acoustics,Starter,2024-10-15,299,5,7,Low,Europe,Hardware
ACC-214,Catalyst Energy,Pro,2024-10-31,2100,42,8,Low,Asia-Pacific,Energy
ACC-215,Prism Analytics,Enterprise,2024-11-18,5900,125,9,Low,North America,Technology
ACC-216,Terra Agriculture,Starter,2024-12-05,399,7,5,High,Latin America,Agriculture
ACC-217,Omni Retail,Pro,2024-12-22,1650,32,7,Medium,Europe,Retail
ACC-218,Nexus Cyber,Enterprise,2025-01-10,6100,130,9,Low,North America,Security
ACC-219,Aura Beauty,Starter,2025-01-28,299,4,6,Medium,Asia-Pacific,Cosmetics
ACC-220,Titan Heavy Industries,Enterprise,2025-02-14,9400,230,8,Low,North America,Manufacturing
ACC-221,Horizon Cloud,Pro,2025-02-28,2400,48,9,Low,Europe,Cloud
ACC-222,Flux Dynamics,Starter,2025-03-15,350,6,7,Low,North America,Design
ACC-223,Verve Hospitality,Pro,2025-03-31,1350,26,5,High,Latin America,Hospitality
ACC-224,Synergy Pharma,Enterprise,2025-04-18,7800,175,9,Low,Europe,Pharmaceuticals
ACC-225,Krypton Crypto,Pro,2025-05-06,1900,38,8,Low,Asia-Pacific,Fintech
ACC-226,Strata Real Estate,Starter,2025-05-24,499,9,6,Medium,North America,Real Estate
ACC-227,Element Materials,Pro,2025-06-11,1600,30,7,Medium,Europe,Materials
ACC-228,Aegis Insurance,Enterprise,2025-06-29,8200,190,9,Low,North America,Insurance
ACC-229,Chronos Media,Starter,2025-07-16,299,5,4,High,Latin America,Media
ACC-230,Vertex Automation,Enterprise,2025-08-04,6800,150,10,Low,Asia-Pacific,Robotics`,
  },
  {
    id: 'tech-stocks',
    title: 'Global Tech & Market Financials',
    category: 'Finance & Stocks',
    description: 'Financial indicators for leading tech organizations including Market Cap, P/E Ratio, Revenue Growth, and Profit Margins.',
    rowCount: 25,
    csvContent: `Company,Ticker,Sector,Market_Cap_B,PE_Ratio,Revenue_Growth_Pct,Profit_Margin_Pct,Employees,Headquarters
Apple,AAPL,Consumer Electronics,3450.2,32.4,8.5,25.3,161000,United States
Microsoft,MSFT,Cloud & Software,3180.5,35.1,14.2,36.4,221000,United States
NVIDIA,NVDA,Semiconductors,2920.0,46.8,112.4,54.8,29600,United States
Alphabet,GOOGL,Internet & Search,2150.8,24.6,13.8,24.1,180870,United States
Amazon,AMZN,E-Commerce & Cloud,1980.4,41.2,12.5,7.8,1525000,United States
Meta,META,Social Media,1420.6,26.9,22.1,34.5,67317,United States
TSMC,TSM,Semiconductors,890.3,27.5,28.4,41.2,73000,Taiwan
Tencent,TCEHY,Gaming & Social,460.8,19.2,9.6,23.5,105000,China
ASML,ASML,Semiconductor Equipment,380.2,38.5,15.2,28.9,42000,Netherlands
Salesforce,CRM,Enterprise Cloud,275.4,36.2,11.0,17.4,72682,United States
Adobe,ADBE,Creative Software,230.1,33.8,10.2,29.1,29945,United States
SAP,SAP,Enterprise ERP,245.9,42.0,8.8,16.2,107602,Germany
Qualcomm,QCOM,Telecom & Chips,195.4,18.4,19.1,26.7,50000,United States
ServiceNow,NOW,Workflow Cloud,185.2,52.3,22.8,12.8,23000,United States
Intuit,INTU,Fintech Software,172.8,48.1,12.0,20.4,18200,United States
AMD,AMD,Semiconductors,240.5,58.2,18.5,11.2,26000,United States
Shopify,SHOP,E-Commerce Platform,110.4,62.0,23.4,8.1,8300,Canada
Uber,UBER,Mobility & Delivery,155.8,31.5,15.8,5.4,30400,United States
Snowflake,SNOW,Data Cloud,48.2,78.5,28.9,-12.4,7000,United States
Palantir,PLTR,Data Analytics,75.6,85.2,27.1,18.5,3800,United States`,
  },
  {
    id: 'marketing-campaigns',
    title: 'Omnichannel Marketing & Ad Campaigns',
    category: 'Marketing & Growth',
    description: 'Ad performance across Google Ads, Meta, LinkedIn, TikTok, and YouTube with Spend, Clicks, Conversions, and ROAS.',
    rowCount: 35,
    csvContent: `Campaign_ID,Channel,Target_Audience,Spend_USD,Impressions,Clicks,Conversions,Cost_Per_Acquisition,ROAS
CMP-801,Google Search,High Intent Buyers,14500,240000,12400,680,21.32,4.8
CMP-802,Meta Instagram,Gen Z Fashion,8200,520000,8900,320,25.63,3.4
CMP-803,LinkedIn Ads,B2B Decision Makers,18900,110000,3100,195,96.92,5.2
CMP-804,TikTok,Young Creators,6400,890000,16500,410,15.61,2.9
CMP-805,YouTube Video,Tech Enthusiasts,12000,450000,7200,280,42.86,3.1
CMP-806,Google Search,Competitor Terms,9800,180000,8100,410,23.90,4.2
CMP-807,Meta Facebook,Retargeting Abandoned Cart,5600,190000,6400,490,11.43,6.5
CMP-808,LinkedIn Ads,HR Leaders,14200,95000,2400,140,101.43,4.6
CMP-809,Google Display,Brand Awareness,4500,780000,5200,110,40.91,1.8
CMP-810,TikTok,Viral Challenge,7800,1200000,22000,530,14.72,3.3
CMP-811,Meta Instagram,Lookalike 1%,9100,410000,9400,440,20.68,3.9
CMP-812,Google Search,Local Services,11300,160000,9800,560,20.18,4.5
CMP-813,YouTube Video,Product Tutorial,8500,310000,4900,210,40.48,2.7
CMP-814,Meta Facebook,VIP Customer Upsell,4200,120000,5800,510,8.24,7.8
CMP-815,LinkedIn Ads,CTOs & Engineers,21500,130000,3600,230,93.48,5.8`,
  },
];
