import { DarkTheme } from '@/theme/theme';
import { Entypo } from '@expo/vector-icons';
import { Image, Text, TouchableOpacity, View } from 'react-native';

const About = () => {
  return (
    <View style={{ alignItems: 'center' }}>
      <Image
        source={require('@/assets/icon.png')}
        style={{ width: 100, height: 100, marginBottom: 30, borderRadius: 10 }}
      />
      <Text
        style={[
          {
            marginBottom: 14,
            color: 'white',
            lineHeight: 20,
            textAlign: 'justify',
            fontFamily: DarkTheme.typography.fonts.medium,
          },
        ]}
      >
        Narraplus Nigeria
      </Text>
      <Text
        style={{
          color: 'white',
          lineHeight: 20,
          textAlign: 'justify',
          fontFamily: DarkTheme.typography.fonts.medium,
        }}
      >{`Narraplus is the first brand of Narra . A comic brand from Africa that tells African inspired stories, preserve and give them value through comics and animation. Established in 2020. We focus on telling our own stories inspired by the futuristic aspirations of an African child, the realities of our present age and historical tales of Africa. We believe the African stories are significant and we tell them in the most authentic ways using comics and animation. #staytunedtoSM It is an objective of the company to inspire young creatives and motivate adults to take their arts to the next level. And for this, Sign Musea created a comic conference/concert with the goal of bringing the Afro Geeks and pop culture to as many communities as possible. This conference is tagged "THE GEEK INVASION" The first Geek Invasion was carried out in Magboro town of Lagos state. Its purpose to sensitize, empower African Crafts was achieved with over a hundred creatives in attendance.`}</Text>
      <View style={{ alignItems: 'center', paddingBottom: 50 }}>
        <Text style={{ color: 'red', marginTop: 40 }}>Narraplus Nigeria</Text>
        <View
          style={{
            flexDirection: 'row',
            justifyContent: 'center',
            alignItems: 'center',
            columnGap: 14,
            marginTop: 20,
          }}
        >
          <TouchableOpacity>
            <Entypo name="instagram-with-circle" size={24} color="#C13584" />
          </TouchableOpacity>
          <TouchableOpacity>
            <Entypo name="twitter" size={24} color="#00AAEC" />
          </TouchableOpacity>
          <TouchableOpacity>
            <Entypo name="linkedin-with-circle" size={24} color="#0077B5" />
          </TouchableOpacity>
          <TouchableOpacity>
            <Entypo name="facebook-with-circle" size={24} color="#3B5998" />
          </TouchableOpacity>
        </View>
      </View>
    </View>
  );
};

export default About;
