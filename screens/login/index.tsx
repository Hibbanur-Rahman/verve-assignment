import React, { useEffect, useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, Alert } from 'react-native';
import api from '../../config/api.config';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useNavigation } from '@react-navigation/native';

const LoginScreen = () => {
    const navigation = useNavigation();
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const handleEmailChange = (text: any) => {
        setEmail(text);
    }

    const handlePasswordChange = (text: any) => {
        setPassword(text);
    }

    const handleSubmit = async () => {
        if (!email) {
            Alert.alert('Please fill the email fields');
            return;
        }
        if (!password) {
            Alert.alert('Please fill the password fields');
            return;
        }
        try {
            const payload = {
                email: email,
                password: password
            }
            const response = await api.post('/login_service', payload);
            if (response?.status === 200 || response?.status === 201) {
                const data = response?.data;
                console.log('Login successful:', data);
                const accessToken = data?.accessToken;
                const user = data?.user;
                await AsyncStorage.setItem('accessToken', accessToken);
                await AsyncStorage.setItem('user', JSON.stringify(user));
                // Navigate to the home screen
                navigation.navigate('Home');
            } else {
                Alert.alert('Login failed');
            }

        } catch (error: any) {
            console.log('Error:', error);
            Alert.alert('An error occurred during login');
        }

    }
    useEffect(() => {
        const checkToken = async () => {
            try {
                const token = await AsyncStorage.getItem('accessToken');
                if (token) {
                    navigation.navigate('Home');
                }
            } catch (error) {
                console.log('Error checking token:', error);
            }
        };
        checkToken();
    }, []);


    return (
        <View style={{ padding: 20 }}>
            <Text>Login Screen</Text>
            <View style={{ marginBottom: 10 }}>
                <Text>Email</Text>
                <TextInput style={{
                    borderWidth: 1,
                    borderColor: '#ccc',
                    padding: 10,
                    borderRadius: 5,
                    marginBottom: 10,
                    color: '#000'
                }}
                    placeholderTextColor="#999"

                    placeholder="Email" value={email} onChange={(text) => handleEmailChange(text)} />

            </View>
            <View>
                <Text>Password</Text>
                <TextInput style={{
                    borderWidth: 1,
                    borderColor: '#ccc',
                    padding: 10,
                    borderRadius: 5,
                    marginBottom: 10,
                    color: '#000'
                }} placeholderTextColor="#999" placeholder="Password" value={password} onChange={(text) => handlePasswordChange(text)} />
            </View>

            <TouchableOpacity style={{
                backgroundColor: '#007AFF',
                padding: 10,
                borderRadius: 5,
                alignItems: 'center'
            }} onPress={handleSubmit}>
                <Text>Submit</Text>
            </TouchableOpacity>
        </View>
    )
}

export default LoginScreen;