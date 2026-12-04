import {
  FactionId,
  IndianRegionId,
  LanguageCode,
  MapDefinition,
  MapNodeTemplate,
  Point,
} from '../types/game';

export interface IndianStateRecord {
  stateName: string;
  entityType: 'State' | 'Union Territory';
  regionId: IndianRegionId;
  regionLabel: string;
  suggestedLang: LanguageCode;
  capital: string;
  districts: string[];
}

/**
 * Complete directory of all 28 States and 8 Union Territories of India
 * with their administrative districts.
 */
export const ALL_INDIAN_STATES_AND_UTS: IndianStateRecord[] = [
  {
    stateName: 'Andhra Pradesh',
    entityType: 'State',
    regionId: 'SOUTH',
    regionLabel: 'South India',
    suggestedLang: 'te',
    capital: 'Amaravati',
    districts: [
      'Alluri Sitharama Raju', 'Anakapalli', 'Ananthapuramu', 'Annamayya', 'Bapatla',
      'Chittoor', 'Dr. B.R. Ambedkar Konaseema', 'East Godavari', 'Eluru', 'Guntur',
      'Kakinada', 'Krishna', 'Kurnool', 'Nandyal', 'NTR', 'Palnadu',
      'Parvathipuram Manyam', 'Prakasam', 'Sri Potti Sriramulu Nellore',
      'Sri Sathya Sai', 'Srikakulam', 'Tirupati', 'Visakhapatnam',
      'Vizianagaram', 'West Godavari', 'YSR Kadapa',
    ],
  },
  {
    stateName: 'Arunachal Pradesh',
    entityType: 'State',
    regionId: 'NORTHEAST',
    regionLabel: 'Northeast India',
    suggestedLang: 'en',
    capital: 'Itanagar',
    districts: [
      'Anjaw', 'Bichom', 'Capital Complex Itanagar', 'Changlang', 'Dibang Valley',
      'East Kameng', 'East Siang', 'Kamle', 'Keyi Panyor', 'Kra Daadi',
      'Kurung Kumey', 'Leparada', 'Lohit', 'Longding', 'Lower Dibang Valley',
      'Lower Siang', 'Lower Subansiri', 'Namsai', 'Pakke-Kessang', 'Papum Pare',
      'Shi Yomi', 'Siang', 'Tawang', 'Tirap', 'Upper Siang', 'Upper Subansiri',
      'West Kameng', 'West Siang',
    ],
  },
  {
    stateName: 'Assam',
    entityType: 'State',
    regionId: 'NORTHEAST',
    regionLabel: 'Northeast India',
    suggestedLang: 'en',
    capital: 'Dispur',
    districts: [
      'Bajali', 'Baksa', 'Barpeta', 'Biswanath', 'Bongaigaon', 'Cachar',
      'Charaideo', 'Chirang', 'Darrang', 'Dhemaji', 'Dhubri', 'Dibrugarh',
      'Dima Hasao', 'Goalpara', 'Golaghat', 'Hailakandi', 'Hojai', 'Jorhat',
      'Kamrup Metropolitan', 'Kamrup Rural', 'Karbi Anglong', 'Kokrajhar',
      'Lakhimpur', 'Majuli', 'Morigaon', 'Nagaon', 'Nalbari', 'Sivasagar',
      'Sonitpur', 'South Salmara-Mankachar', 'Sribhumi', 'Tamulpur', 'Tinsukia',
      'Udalguri', 'West Karbi Anglong',
    ],
  },
  {
    stateName: 'Bihar',
    entityType: 'State',
    regionId: 'EAST',
    regionLabel: 'East India',
    suggestedLang: 'hi',
    capital: 'Patna',
    districts: [
      'Araria', 'Arwal', 'Aurangabad', 'Banka', 'Begusarai', 'Bhagalpur',
      'Bhojpur', 'Buxar', 'Darbhanga', 'East Champaran', 'Gaya', 'Gopalganj',
      'Jamui', 'Jehanabad', 'Kaimur', 'Katihar', 'Khagaria', 'Kishanganj',
      'Lakhisarai', 'Madhepura', 'Madhubani', 'Munger', 'Muzaffarpur',
      'Nalanda', 'Nawada', 'Patna', 'Purnia', 'Rohtas', 'Saharsa',
      'Samastipur', 'Saran', 'Sheikhpura', 'Sheohar', 'Sitamarhi', 'Siwan',
      'Supaul', 'Vaishali', 'West Champaran',
    ],
  },
  {
    stateName: 'Chhattisgarh',
    entityType: 'State',
    regionId: 'CENTRAL',
    regionLabel: 'Central India',
    suggestedLang: 'hi',
    capital: 'Raipur',
    districts: [
      'Balod', 'Balodabazar-Bhatapara', 'Balrampur-Ramanujganj', 'Bastar',
      'Bemetara', 'Bijapur', 'Bilaspur', 'Dantewada', 'Dhamtari', 'Durg',
      'Gariyaband', 'Gaurela-Pendra-Marwahi', 'Janjgir-Champa', 'Jashpur',
      'Kabirdham', 'Khairagarh-Chhuikhadan-Gandai', 'Kondagaon', 'Korba',
      'Koriya', 'Mahasamund', 'Manendragarh-Chirmiri-Bharatpur',
      'Mohla-Manpur-Ambagarh Chouki', 'Mungeli', 'Narayanpur', 'Raigarh',
      'Raipur', 'Rajnandgaon', 'Sakti', 'Sarangarh-Bilaigarh', 'Sukma',
      'Surajpur', 'Surguja', 'Uttar Bastar Kanker',
    ],
  },
  {
    stateName: 'Goa',
    entityType: 'State',
    regionId: 'WEST',
    regionLabel: 'West India',
    suggestedLang: 'en',
    capital: 'Panaji',
    districts: ['North Goa', 'South Goa'],
  },
  {
    stateName: 'Gujarat',
    entityType: 'State',
    regionId: 'WEST',
    regionLabel: 'West India',
    suggestedLang: 'hi',
    capital: 'Gandhinagar',
    districts: [
      'Ahmedabad', 'Amreli', 'Anand', 'Aravalli', 'Banaskantha', 'Bharuch',
      'Bhavnagar', 'Botad', 'Chhota Udaipur', 'Dahod', 'Dangs',
      'Devbhumi Dwarka', 'Gandhinagar', 'Gir Somnath', 'Jamnagar', 'Junagadh',
      'Kheda', 'Kutch', 'Mahisagar', 'Mehsana', 'Morbi', 'Narmada',
      'Navsari', 'Panchmahal', 'Patan', 'Porbandar', 'Rajkot', 'Sabarkantha',
      'Surat', 'Surendranagar', 'Tapi', 'Vadodara', 'Valsad',
    ],
  },
  {
    stateName: 'Haryana',
    entityType: 'State',
    regionId: 'NORTH',
    regionLabel: 'North India',
    suggestedLang: 'hi',
    capital: 'Chandigarh',
    districts: [
      'Ambala', 'Bhiwani', 'Charkhi Dadri', 'Faridabad', 'Fatehabad',
      'Gurugram', 'Hisar', 'Jhajjar', 'Jind', 'Kaithal', 'Karnal',
      'Kurukshetra', 'Mahendragarh', 'Nuh', 'Palwal', 'Panchkula', 'Panipat',
      'Rewari', 'Rohtak', 'Sirsa', 'Sonipat', 'Yamunanagar',
    ],
  },
  {
    stateName: 'Himachal Pradesh',
    entityType: 'State',
    regionId: 'NORTH',
    regionLabel: 'North India',
    suggestedLang: 'hi',
    capital: 'Shimla',
    districts: [
      'Bilaspur', 'Chamba', 'Hamirpur', 'Kangra', 'Kinnaur', 'Kullu',
      'Lahaul and Spiti', 'Mandi', 'Shimla', 'Sirmaur', 'Solan', 'Una',
    ],
  },
  {
    stateName: 'Jharkhand',
    entityType: 'State',
    regionId: 'EAST',
    regionLabel: 'East India',
    suggestedLang: 'hi',
    capital: 'Ranchi',
    districts: [
      'Bokaro', 'Chatra', 'Deoghar', 'Dhanbad', 'Dumka', 'East Singhbhum',
      'Garhwa', 'Giridih', 'Godda', 'Gumla', 'Hazaribagh', 'Jamtara',
      'Khunti', 'Koderma', 'Latehar', 'Lohardaga', 'Pakur', 'Palamu',
      'Ramgarh', 'Ranchi', 'Sahebganj', 'Saraikela Kharsawan', 'Simdega',
      'West Singhbhum',
    ],
  },
  {
    stateName: 'Karnataka',
    entityType: 'State',
    regionId: 'SOUTH',
    regionLabel: 'South India',
    suggestedLang: 'en',
    capital: 'Bengaluru',
    districts: [
      'Bagalkot', 'Ballari', 'Belagavi', 'Bengaluru Rural', 'Bengaluru Urban',
      'Bidar', 'Chamarajanagar', 'Chikkaballapura', 'Chikkamagaluru',
      'Chitradurga', 'Dakshina Kannada', 'Davanagere', 'Dharwad', 'Gadag',
      'Hassan', 'Haveri', 'Kalaburagi', 'Kodagu', 'Kolar', 'Koppal', 'Mandya',
      'Mysuru', 'Raichur', 'Ramanagara', 'Shivamogga', 'Tumakuru', 'Udupi',
      'Uttara Kannada', 'Vijayanagara', 'Vijayapura', 'Yadgir',
    ],
  },
  {
    stateName: 'Kerala',
    entityType: 'State',
    regionId: 'SOUTH',
    regionLabel: 'South India',
    suggestedLang: 'ml',
    capital: 'Thiruvananthapuram',
    districts: [
      'Alappuzha', 'Ernakulam', 'Idukki', 'Kannur', 'Kasaragod', 'Kollam',
      'Kottayam', 'Kozhikode', 'Malappuram', 'Palakkad', 'Pathanamthitta',
      'Thiruvananthapuram', 'Thrissur', 'Wayanad',
    ],
  },
  {
    stateName: 'Madhya Pradesh',
    entityType: 'State',
    regionId: 'CENTRAL',
    regionLabel: 'Central India',
    suggestedLang: 'hi',
    capital: 'Bhopal',
    districts: [
      'Agar Malwa', 'Alirajpur', 'Anuppur', 'Ashoknagar', 'Balaghat',
      'Barwani', 'Betul', 'Bhind', 'Bhopal', 'Burhanpur', 'Chhatarpur',
      'Chhindwara', 'Damoh', 'Datia', 'Dewas', 'Dhar', 'Dindori', 'Guna',
      'Gwalior', 'Harda', 'Indore', 'Jabalpur', 'Jhabua', 'Katni',
      'Khandwa', 'Khargone', 'Maihar', 'Mandla', 'Mandsaur', 'Mauganj',
      'Morena', 'Narmadapuram', 'Narsinghpur', 'Neemuch', 'Niwari',
      'Pandhurna', 'Panna', 'Raisen', 'Rajgarh', 'Ratlam', 'Rewa', 'Sagar',
      'Satna', 'Sehore', 'Seoni', 'Shahdol', 'Shajapur', 'Sheopur',
      'Shivpuri', 'Sidhi', 'Singrauli', 'Tikamgarh', 'Ujjain', 'Umaria',
      'Vidisha',
    ],
  },
  {
    stateName: 'Maharashtra',
    entityType: 'State',
    regionId: 'WEST',
    regionLabel: 'West India',
    suggestedLang: 'mr',
    capital: 'Mumbai',
    districts: [
      'Ahilyanagar', 'Akola', 'Amravati', 'Beed', 'Bhandara', 'Buldhana',
      'Chandrapur', 'Chhatrapati Sambhajinagar', 'Dharashiv', 'Dhule',
      'Gadchiroli', 'Gondia', 'Hingoli', 'Jalgaon', 'Jalna', 'Kolhapur',
      'Latur', 'Mumbai City', 'Mumbai Suburban', 'Nagpur', 'Nanded',
      'Nandurbar', 'Nashik', 'Palghar', 'Parbhani', 'Pune', 'Raigad',
      'Ratnagiri', 'Sangli', 'Satara', 'Sindhudurg', 'Solapur', 'Thane',
      'Wardha', 'Washim', 'Yavatmal',
    ],
  },
  {
    stateName: 'Manipur',
    entityType: 'State',
    regionId: 'NORTHEAST',
    regionLabel: 'Northeast India',
    suggestedLang: 'en',
    capital: 'Imphal',
    districts: [
      'Bishnupur', 'Chandel', 'Churachandpur', 'Imphal East', 'Imphal West',
      'Jiribam', 'Kakching', 'Kamjong', 'Kangpokpi', 'Noney', 'Pherzawl',
      'Senapati', 'Tamenglong', 'Tengnoupal', 'Thoubal', 'Ukhrul',
    ],
  },
  {
    stateName: 'Meghalaya',
    entityType: 'State',
    regionId: 'NORTHEAST',
    regionLabel: 'Northeast India',
    suggestedLang: 'en',
    capital: 'Shillong',
    districts: [
      'East Garo Hills', 'East Jaintia Hills', 'East Khasi Hills',
      'Eastern West Khasi Hills', 'North Garo Hills', 'Ri Bhoi',
      'South Garo Hills', 'South West Garo Hills', 'South West Khasi Hills',
      'West Garo Hills', 'West Jaintia Hills', 'West Khasi Hills',
    ],
  },
  {
    stateName: 'Mizoram',
    entityType: 'State',
    regionId: 'NORTHEAST',
    regionLabel: 'Northeast India',
    suggestedLang: 'en',
    capital: 'Aizawl',
    districts: [
      'Aizawl', 'Champhai', 'Hnahthial', 'Khawzawl', 'Kolasib', 'Lawngtlai',
      'Lunglei', 'Mamit', 'Saitual', 'Serchhip', 'Siaha',
    ],
  },
  {
    stateName: 'Nagaland',
    entityType: 'State',
    regionId: 'NORTHEAST',
    regionLabel: 'Northeast India',
    suggestedLang: 'en',
    capital: 'Kohima',
    districts: [
      'Chümoukedima', 'Dimapur', 'Kiphire', 'Kohima', 'Longleng', 'Meluri',
      'Mokokchung', 'Mon', 'Niuland', 'Noklak', 'Peren', 'Phek', 'Shamator',
      'Tseminyü', 'Tuensang', 'Wokha', 'Zünheboto',
    ],
  },
  {
    stateName: 'Odisha',
    entityType: 'State',
    regionId: 'EAST',
    regionLabel: 'East India',
    suggestedLang: 'en',
    capital: 'Bhubaneswar',
    districts: [
      'Angul', 'Balangir', 'Balasore', 'Bargarh', 'Bhadrak', 'Boudh',
      'Cuttack', 'Deogarh', 'Dhenkanal', 'Gajapati', 'Ganjam', 'Jagatsinghpur',
      'Jajpur', 'Jharsuguda', 'Kalahandi', 'Kandhamal', 'Kendrapara',
      'Kendujhar', 'Khordha', 'Koraput', 'Malkangiri', 'Mayurbhanj',
      'Nabarangpur', 'Nayagarh', 'Nuapada', 'Puri', 'Rayagada', 'Sambalpur',
      'Subarnapur', 'Sundargarh',
    ],
  },
  {
    stateName: 'Punjab',
    entityType: 'State',
    regionId: 'NORTH',
    regionLabel: 'North India',
    suggestedLang: 'hi',
    capital: 'Chandigarh',
    districts: [
      'Amritsar', 'Barnala', 'Bathinda', 'Faridkot', 'Fatehgarh Sahib',
      'Fazilka', 'Ferozepur', 'Gurdaspur', 'Hoshiarpur', 'Jalandhar',
      'Kapurthala', 'Ludhiana', 'Malerkotla', 'Mansa', 'Moga', 'Mohali',
      'Pathankot', 'Patiala', 'Rupnagar', 'Sangrur', 'Shaheed Bhagat Singh Nagar',
      'Sri Muktsar Sahib', 'Tarn Taran',
    ],
  },
  {
    stateName: 'Rajasthan',
    entityType: 'State',
    regionId: 'NORTH',
    regionLabel: 'North India',
    suggestedLang: 'hi',
    capital: 'Jaipur',
    districts: [
      'Ajmer', 'Alwar', 'Balotra', 'Banswara', 'Baran', 'Barmer', 'Beawar',
      'Bharatpur', 'Bhilwara', 'Bikaner', 'Bundi', 'Chittorgarh', 'Churu',
      'Dausa', 'Deeg', 'Dholpur', 'Didwana-Kuchaman', 'Dungarpur',
      'Hanumangarh', 'Jaipur', 'Jaisalmer', 'Jalore', 'Jhalawar',
      'Jhunjhunu', 'Jodhpur', 'Karauli', 'Khairthal-Tijara', 'Kota',
      'Kotputli-Behror', 'Nagaur', 'Pali', 'Phalodi', 'Pratapgarh',
      'Rajsamand', 'Salumbar', 'Sanchore', 'Sawai Madhopur', 'Sikar',
      'Sirohi', 'Sri Ganganagar', 'Tonk', 'Udaipur',
    ],
  },
  {
    stateName: 'Sikkim',
    entityType: 'State',
    regionId: 'NORTHEAST',
    regionLabel: 'Northeast India',
    suggestedLang: 'en',
    capital: 'Gangtok',
    districts: ['Gangtok', 'Gyalshing', 'Mangan', 'Namchi', 'Pakyong', 'Soreng'],
  },
  {
    stateName: 'Tamil Nadu',
    entityType: 'State',
    regionId: 'SOUTH',
    regionLabel: 'South India',
    suggestedLang: 'ta',
    capital: 'Chennai',
    districts: [
      'Ariyalur', 'Chengalpattu', 'Chennai', 'Coimbatore', 'Cuddalore',
      'Dharmapuri', 'Dindigul', 'Erode', 'Kallakurichi', 'Kanchipuram',
      'Kanyakumari', 'Karur', 'Krishnagiri', 'Madurai', 'Mayiladuthurai',
      'Nagapattinam', 'Namakkal', 'Nilgiris', 'Perambalur', 'Pudukkottai',
      'Ramanathapuram', 'Ranipet', 'Salem', 'Sivaganga', 'Tenkasi',
      'Thanjavur', 'Theni', 'Thoothukudi', 'Tiruchirappalli', 'Tirunelveli',
      'Tirupattur', 'Tiruppur', 'Tiruvallur', 'Tiruvannamalai', 'Tiruvarur',
      'Vellore', 'Villupuram', 'Virudhunagar',
    ],
  },
  {
    stateName: 'Telangana',
    entityType: 'State',
    regionId: 'SOUTH',
    regionLabel: 'South India',
    suggestedLang: 'te',
    capital: 'Hyderabad',
    districts: [
      'Adilabad', 'Bhadradri Kothagudem', 'Hanumakonda', 'Hyderabad',
      'Jagitial', 'Jangaon', 'Jayashankar Bhupalapally', 'Jogulamba Gadwal',
      'Kamareddy', 'Karimnagar', 'Khammam', 'Kumuram Bheem Asifabad',
      'Mahabubabad', 'Mahabubnagar', 'Mancherial', 'Medak',
      'Medchal-Malkajgiri', 'Mulugu', 'Nagarkurnool', 'Nalgonda', 'Narayanpet',
      'Nirmal', 'Nizamabad', 'Peddapalli', 'Rajanna Sircilla', 'Rangareddy',
      'Sangareddy', 'Siddipet', 'Suryapet', 'Vikarabad', 'Wanaparthy',
      'Warangal', 'Yadadri Bhuvanagiri',
    ],
  },
  {
    stateName: 'Tripura',
    entityType: 'State',
    regionId: 'NORTHEAST',
    regionLabel: 'Northeast India',
    suggestedLang: 'bn',
    capital: 'Agartala',
    districts: [
      'Dhalai', 'Gomati', 'Khowai', 'North Tripura', 'Sepahijala',
      'South Tripura', 'Unakoti', 'West Tripura',
    ],
  },
  {
    stateName: 'Uttar Pradesh',
    entityType: 'State',
    regionId: 'NORTH',
    regionLabel: 'North India',
    suggestedLang: 'hi',
    capital: 'Lucknow',
    districts: [
      'Agra', 'Aligarh', 'Ambedkar Nagar', 'Amethi', 'Amroha', 'Auraiya',
      'Ayodhya', 'Azamgarh', 'Baghpat', 'Bahraich', 'Ballia', 'Balrampur',
      'Banda', 'Barabanki', 'Bareilly', 'Basti', 'Bhadohi', 'Bijnor', 'Budaun',
      'Bulandshahr', 'Chandauli', 'Chitrakoot', 'Deoria', 'Etah', 'Etawah',
      'Farrukhabad', 'Fatehpur', 'Firozabad', 'Gautam Buddha Nagar',
      'Ghaziabad', 'Ghazipur', 'Gonda', 'Gorakhpur', 'Hamirpur', 'Hapur',
      'Hardoi', 'Hathras', 'Jalaun', 'Jaunpur', 'Jhansi', 'Kannauj',
      'Kanpur Dehat', 'Kanpur Nagar', 'Kasganj', 'Kaushambi', 'Kushinagar',
      'Lakhimpur Kheri', 'Lalitpur', 'Lucknow', 'Maharajganj', 'Mahoba',
      'Mainpuri', 'Mathura', 'Mau', 'Meerut', 'Mirzapur', 'Moradabad',
      'Muzaffarnagar', 'Pilibhit', 'Pratapgarh', 'Prayagraj', 'Raebareli',
      'Rampur', 'Saharanpur', 'Sambhal', 'Sant Kabir Nagar', 'Shahjahanpur',
      'Shamli', 'Shravasti', 'Siddharthnagar', 'Sitapur', 'Sonbhadra',
      'Sultanpur', 'Unnao', 'Varanasi',
    ],
  },
  {
    stateName: 'Uttarakhand',
    entityType: 'State',
    regionId: 'NORTH',
    regionLabel: 'North India',
    suggestedLang: 'hi',
    capital: 'Dehradun',
    districts: [
      'Almora', 'Bageshwar', 'Chamoli', 'Champawat', 'Dehradun', 'Haridwar',
      'Nainital', 'Pauri Garhwal', 'Pithoragarh', 'Rudraprayag',
      'Tehri Garhwal', 'Udham Singh Nagar', 'Uttarkashi',
    ],
  },
  {
    stateName: 'West Bengal',
    entityType: 'State',
    regionId: 'EAST',
    regionLabel: 'East India',
    suggestedLang: 'bn',
    capital: 'Kolkata',
    districts: [
      'Alipurduar', 'Bankura', 'Birbhum', 'Cooch Behar', 'Dakshin Dinajpur',
      'Darjeeling', 'Hooghly', 'Howrah', 'Jalpaiguri', 'Jhargram',
      'Kalimpong', 'Kolkata', 'Malda', 'Murshidabad', 'Nadia',
      'North 24 Parganas', 'Paschim Bardhaman', 'Paschim Medinipur',
      'Purba Bardhaman', 'Purba Medinipur', 'Purulia', 'South 24 Parganas',
      'Uttar Dinajpur',
    ],
  },
  // Union Territories (8)
  {
    stateName: 'Andaman and Nicobar Islands',
    entityType: 'Union Territory',
    regionId: 'EAST',
    regionLabel: 'Islands',
    suggestedLang: 'en',
    capital: 'Port Blair',
    districts: ['Nicobar', 'North and Middle Andaman', 'South Andaman'],
  },
  {
    stateName: 'Chandigarh',
    entityType: 'Union Territory',
    regionId: 'NORTH',
    regionLabel: 'North India',
    suggestedLang: 'hi',
    capital: 'Chandigarh',
    districts: ['Chandigarh'],
  },
  {
    stateName: 'Dadra and Nagar Haveli and Daman and Diu',
    entityType: 'Union Territory',
    regionId: 'WEST',
    regionLabel: 'West India',
    suggestedLang: 'hi',
    capital: 'Daman',
    districts: ['Dadra and Nagar Haveli', 'Daman', 'Diu'],
  },
  {
    stateName: 'Delhi',
    entityType: 'Union Territory',
    regionId: 'NORTH',
    regionLabel: 'North India',
    suggestedLang: 'hi',
    capital: 'New Delhi',
    districts: [
      'Central Delhi', 'East Delhi', 'New Delhi', 'North Delhi',
      'North East Delhi', 'North West Delhi', 'Shahdara', 'South Delhi',
      'South East Delhi', 'South West Delhi', 'West Delhi',
    ],
  },
  {
    stateName: 'Jammu and Kashmir',
    entityType: 'Union Territory',
    regionId: 'NORTH',
    regionLabel: 'North India',
    suggestedLang: 'hi',
    capital: 'Srinagar / Jammu',
    districts: [
      'Anantnag', 'Bandipora', 'Baramulla', 'Budgam', 'Doda', 'Ganderbal',
      'Jammu', 'Kathua', 'Kishtwar', 'Kulgam', 'Kupwara', 'Poonch',
      'Pulwama', 'Rajouri', 'Ramban', 'Reasi', 'Samba', 'Shopian',
      'Srinagar', 'Udhampur',
    ],
  },
  {
    stateName: 'Ladakh',
    entityType: 'Union Territory',
    regionId: 'NORTH',
    regionLabel: 'North India',
    suggestedLang: 'en',
    capital: 'Leh',
    districts: ['Changthang', 'Drass', 'Kargil', 'Leh', 'Nubra', 'Sankoo', 'Sham', 'Zanskar'],
  },
  {
    stateName: 'Lakshadweep',
    entityType: 'Union Territory',
    regionId: 'SOUTH',
    regionLabel: 'Islands',
    suggestedLang: 'ml',
    capital: 'Kavaratti',
    districts: [
      'Agatti', 'Amini', 'Andrott', 'Bitra', 'Chetlat',
      'Kadmat', 'Kalpeni', 'Kavaratti', 'Kiltan', 'Minicoy',
    ],
  },
  {
    stateName: 'Puducherry',
    entityType: 'Union Territory',
    regionId: 'SOUTH',
    regionLabel: 'South India',
    suggestedLang: 'ta',
    capital: 'Puducherry',
    districts: ['Karaikal', 'Mahe', 'Puducherry', 'Yanam'],
  },
];

export function getStateRecord(stateName: string): IndianStateRecord {
  return (
    ALL_INDIAN_STATES_AND_UTS.find(
      (s) => s.stateName.toLowerCase() === stateName.toLowerCase()
    ) ?? ALL_INDIAN_STATES_AND_UTS.find((s) => s.stateName === 'Kerala')!
  );
}

export function getDistrictsForState(stateName: string): string[] {
  return getStateRecord(stateName).districts;
}

export function getRandomStateAndDistrict(): {
  stateName: string;
  districtName: string;
  regionId: IndianRegionId;
} {
  const st =
    ALL_INDIAN_STATES_AND_UTS[
      Math.floor(Math.random() * ALL_INDIAN_STATES_AND_UTS.length)
    ];
  const dist =
    st.districts[Math.floor(Math.random() * st.districts.length)] ?? st.capital;
  return {
    stateName: st.stateName,
    districtName: dist,
    regionId: st.regionId,
  };
}

export const TOTAL_DISTRICTS_COUNT = ALL_INDIAN_STATES_AND_UTS.reduce(
  (sum, s) => sum + s.districts.length,
  0
);

/**
 * Generates a clean, crisp, contiguous polygon district battle map (800 x 960)
 * for ANY chosen Indian State / UT, placing the player's chosen starting district
 * at their home stronghold and populating neighboring districts with balanced rivals & neutrals.
 */
export function generateStateDistrictBattleMap(
  stateName: string,
  startDistrictName: string
): MapDefinition {
  const st = getStateRecord(stateName);
  const allDistricts = [...st.districts];

  // Ensure startDistrict is valid for this state (or fallback to first/random)
  const resolvedStart =
    allDistricts.find((d) => d.toLowerCase() === startDistrictName.toLowerCase()) ??
    allDistricts[0];

  // Pick up to 12 districts so the map is crisp, readable, and fits 800x960 cleanly
  const others = allDistricts.filter((d) => d !== resolvedStart);
  // Deterministic-ish selection rotated by start district so nearby districts appear
  const startIdx = Math.max(0, allDistricts.indexOf(resolvedStart));
  const rotatedOthers = [
    ...others.slice(startIdx % Math.max(1, others.length)),
    ...others.slice(0, startIdx % Math.max(1, others.length)),
  ];

  // If state has very few districts (e.g. Goa = 2, Chandigarh = 1), supplement with sub-zones/towns so battle has 6-9 nodes
  const fillerZones = [
    `${st.capital} North`,
    `${st.capital} South`,
    `${st.capital} East`,
    `${st.capital} West`,
    `${st.stateName} Coast`,
    `${st.stateName} Ridge`,
    `${st.stateName} Valley`,
  ];

  const chosenNames = [resolvedStart, ...rotatedOthers].slice(0, 12);
  let fIdx = 0;
  while (chosenNames.length < 7 && fIdx < fillerZones.length) {
    const fName = fillerZones[fIdx++];
    if (!chosenNames.includes(fName)) chosenNames.push(fName);
  }

  // Create a clean perturbed grid mosaic inside a 640x760 bounding frame centered at (400, 480)
  const count = chosenNames.length;
  const cols = count <= 6 ? 2 : 3;
  const rows = Math.ceil(count / cols);

  const left = 95;
  const right = 705;
  const top = 115;
  const bottom = 845;
  const cellW = (right - left) / cols;
  const cellH = (bottom - top) / rows;

  // Build shared interior grid vertices with mild organic jitter so adjacent borders match seamlessly!
  const seedBase = st.stateName.split('').reduce((a, c) => a + c.charCodeAt(0), 0);
  const pseudoRand = (r: number, c: number, axis: number) => {
    const v = Math.sin(seedBase * 13.7 + r * 37.3 + c * 91.1 + axis * 53.9) * 10000;
    return v - Math.floor(v) - 0.5;
  };

  const gridPts: Point[][] = [];
  for (let r = 0; r <= rows; r++) {
    const rowPts: Point[] = [];
    for (let c = 0; c <= cols; c++) {
      const isOuterX = c === 0 || c === cols;
      const isOuterY = r === 0 || r === rows;
      const jx = (isOuterX ? 0.35 : 0.32) * cellW * pseudoRand(r, c, 1);
      const jy = (isOuterY ? 0.32 : 0.32) * cellH * pseudoRand(r, c, 2);
      rowPts.push({
        x: Math.round(left + c * cellW + jx),
        y: Math.round(top + r * cellH + jy),
      });
    }
    gridPts.push(rowPts);
  }

  // Place player at bottom-left or bottom-center cell, rivals at opposite corners
  const playerCellIdx = count - cols >= 0 ? count - cols : 0;
  const orderedNames = [...chosenNames];
  // Move resolvedStart to playerCellIdx
  const startPos = orderedNames.indexOf(resolvedStart);
  if (startPos !== -1 && startPos !== playerCellIdx) {
    [orderedNames[startPos], orderedNames[playerCellIdx]] = [
      orderedNames[playerCellIdx],
      orderedNames[startPos],
    ];
  }

  const rivalTopRightIdx = Math.min(count - 1, cols - 1);
  const rivalTopLeftIdx = 0 !== playerCellIdx ? 0 : Math.min(count - 1, 1);
  const rivalBottomRightIdx =
    count - 1 !== playerCellIdx && count - 1 !== rivalTopRightIdx ? count - 1 : -1;
  const centerIdx = Math.floor(count / 2);

  const nodes: MapNodeTemplate[] = [];
  const hazards: MapDefinition['hazards'] = [];

  for (let idx = 0; idx < count; idx++) {
    const r = Math.floor(idx / cols);
    const c = idx % cols;
    const tl = gridPts[r][c];
    const tr = gridPts[r][c + 1];
    const br = gridPts[r + 1][c + 1];
    const bl = gridPts[r + 1][c];

    // Add slight mid-edge organic vertices for a natural map look while sharing edges cleanly
    const poly: Point[] = [tl, tr, br, bl];
    const center: Point = {
      x: Math.round((tl.x + tr.x + br.x + bl.x) / 4),
      y: Math.round((tl.y + tr.y + br.y + bl.y) / 4),
    };

    let ownerId: FactionId = 'neutral';
    let initialTroops = 14 + ((idx * 3) % 8);
    let structureType: MapNodeTemplate['structureType'] = 'standard_base';

    if (idx === playerCellIdx) {
      ownerId = 'player';
      initialTroops = 30;
    } else if (idx === rivalTopRightIdx) {
      ownerId = 'rival_1';
      initialTroops = 26;
    } else if (idx === rivalTopLeftIdx && count >= 6) {
      ownerId = 'rival_2';
      initialTroops = 25;
    } else if (idx === rivalBottomRightIdx && count >= 9) {
      ownerId = 'rival_3';
      initialTroops = 24;
    } else if (idx === centerIdx && count >= 6) {
      structureType = 'turret_base';
      initialTroops = 20;
      hazards.push({
        id: `turret_${idx}`,
        type: 'RADAR_TURRET',
        associatedNodeId: `dist_${idx}`,
        center,
        radius: 155,
        fireRate: 3.6,
      });
    }

    nodes.push({
      id: `dist_${idx}`,
      label: orderedNames[idx],
      ownerId,
      center,
      polygon: poly,
      initialTroops,
      structureType,
    });
  }

  return {
    id: `state_${st.stateName.toLowerCase().replace(/[^a-z0-9]+/g, '_')}`,
    levelNumber: 0,
    nameKey: 'stateBattle',
    fallbackName: `${st.stateName} Districts`,
    regionLabel: `${resolvedStart} · ${st.regionLabel}`,
    difficulty: 'MEDIUM',
    mode: 'STATE_BATTLE',
    viewBox: { width: 800, height: 960 },
    neutralGrowthRate: 0.12,
    rewardCoins: 260,
    nodes,
    hazards,
  };
}
