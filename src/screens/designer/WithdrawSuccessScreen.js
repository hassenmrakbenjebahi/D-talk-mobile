import React from 'react';
import WithdrawSuccessScreen from '../shared/WithdrawSuccessScreen';

const WithdrawSuccessScreenWrapper = ({ navigation, route }) => {
  return <WithdrawSuccessScreen navigation={navigation} route={route} userType="designer" />;
};

export default WithdrawSuccessScreenWrapper; 